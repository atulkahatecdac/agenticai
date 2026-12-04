# 14_5 - GraphRAG: turn the help centre into a graph of facts, then answer by following links.
#   1. Build once: an LLM pulls (thing, relation, thing) facts out of every statement
#   2. Answer: pick the things the question is about, and follow their links two steps
# Plain search looks at each statement on its own; the graph connects them.

import warnings
import networkx as nx
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

from shop_kb import STATEMENTS, search

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


class Fact(BaseModel):
    subject: str
    relation: str
    object: str

class Facts(BaseModel):
    facts: list[Fact]


# Step 1 - Build the graph: every fact becomes a link between two things
graph = nx.Graph()
for statement in STATEMENTS:
    facts = llm.with_structured_output(Facts).invoke(
        "Pull 1-3 (subject, relation, object) facts out of this sentence. Use short, singular, "
        "lower-case names (mouse, keyboard, keyfix, pune) and always name the same thing the same way.\n"
        + statement).facts
    for f in facts:
        graph.add_edge(f.subject.lower(), f.object.lower(), relation=f.relation, statement=statement)
print(f"Graph built: {graph.number_of_nodes()} things, {graph.number_of_edges()} links")


# Step 2 - Graph search: start at the things the question names, follow links two steps out
def graph_search(question):
    words = question.lower().replace("?", "").split()
    start = [thing for thing in graph.nodes if thing in words]
    print("Start at:", start)
    found = set()
    for thing in start:
        for near in graph.neighbors(thing):
            found.add(graph.edges[thing, near]["statement"])
            for far in graph.neighbors(near):
                found.add(graph.edges[near, far]["statement"])
                if far != thing:
                    print(f"  {thing} -> {near} -> {far}")
    return list(found)


def answer(question, text):
    return llm.invoke("Answer using ONLY this text. Be brief.\n\nText:\n" + "\n".join(text)
                      + f"\n\nQuestion: {question}").content


# Step 3 - Plain search vs graph search on the same question
question = "In which cities can I get my mouse repaired?"
print("\nQUESTION:", question)
print("\nPLAIN SEARCH:", answer(question, search(question)))
print("\nGRAPH SEARCH:", answer(question, graph_search(question)))
