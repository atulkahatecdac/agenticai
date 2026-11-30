# Corrective RAG (CRAG): grade what was retrieved, then choose a source.
#
#   relevant chunks found -> answer from the knowledge base
#   nothing relevant      -> search the web instead of guessing
#
# Self-RAG (14_2) checks the ANSWER. CRAG checks the RETRIEVED DOCUMENTS.

import warnings

from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langchain_tavily import TavilySearch

from policy_kb import search

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
web = TavilySearch(max_results=3)


class Grade(BaseModel):
    relevant: bool


def is_relevant(question, doc):
    return llm.with_structured_output(Grade).invoke(
        f"Question: {question}\n\nDocument: {doc}\n\nDoes this document help answer the question?"
    ).relevant


def corrective_rag(question):
    docs = search(question, k=3)
    relevant = [d for d in docs if is_relevant(question, d)]
    print(f"[grade] {len(relevant)} of {len(docs)} chunks are relevant")

    if relevant:
        print("[source] knowledge base")
        context = relevant
    else:
        print("[source] web search")
        context = [r["content"] for r in web.invoke({"query": question})["results"]]

    return llm.invoke(
        "Answer using ONLY the context. Be brief.\n\nContext:\n"
        + "\n".join(context) + f"\n\nQuestion: {question}"
    ).content


questions = [
    # In the knowledge base
    "What is the grace period if I miss my health insurance premium payment?",
    # Not in the knowledge base -> web search
    "What is Star Health Insurance's latest published claim settlement ratio?",
]

for q in questions:
    print("\nQUESTION:", q)
    print("ANSWER:", corrective_rag(q))
