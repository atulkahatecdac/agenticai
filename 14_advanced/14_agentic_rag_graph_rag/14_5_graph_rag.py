# GraphRAG: turn documents into a graph of facts, then answer by walking the graph.
#
#   1. Index time: an LLM pulls (subject, relation, object) facts out of each document
#   2. Query time: find the entities in the question, collect every fact connected to them
#
# Vector search treats each chunk on its own. The graph connects facts across documents.

import warnings

import networkx as nx
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

from policy_kb import DOCUMENTS, search

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


class Fact(BaseModel):
    subject: str
    relation: str
    object: str


class Facts(BaseModel):
    facts: list[Fact]


class Nodes(BaseModel):
    nodes: list[str]


# ---- 1. Build the graph (from the health-insurance statements only, to keep it quick) ----
health_docs = [d for d in DOCUMENTS if "health insurance" in d.lower()]

graph = nx.Graph()
for doc in health_docs:
    for f in llm.with_structured_output(Facts).invoke(
        "Extract 2-3 (subject, relation, object) facts from this sentence. Use short entity "
        f"names and always name the same thing the same way.\n\n{doc}"
    ).facts:
        graph.add_edge(f.subject, f.object, relation=f.relation, source=doc)
print(f"Graph built: {graph.number_of_nodes()} entities, {graph.number_of_edges()} relationships")


# ---- 2. Retrieve by walking the graph ----
def graph_search(question):
    picked = llm.with_structured_output(Nodes).invoke(
        f"Graph entities: {list(graph.nodes)}\n\n"
        f"Pick the 1-3 entities from this list that the question is about: {question}"
    ).nodes
    found = [n for n in picked if n in graph]
    print("Graph nodes for this question:", found)

    facts = set()
    for node in found:
        for neighbour in graph.neighbors(node):                # one step away
            edge = graph.edges[node, neighbour]
            print(f"  {node} --[{edge['relation']}]--> {neighbour}")
            facts.add(edge["source"])                          # the document behind that fact
    return list(facts)


def answer(question, docs):
    return llm.invoke(
        "Answer using ONLY the context. Be brief.\n\nContext:\n" + "\n".join(docs)
        + f"\n\nQuestion: {question}"
    ).content


question = ("If I move my health insurance to a new insurer through portability, do I keep "
            "credit for the waiting period I've already completed on pre-existing diseases?")
print("\nQUESTION:", question)

print("\nVECTOR SEARCH ANSWER:", answer(question, search(question)))
print("\nGRAPH SEARCH ANSWER:", answer(question, graph_search(question)))
