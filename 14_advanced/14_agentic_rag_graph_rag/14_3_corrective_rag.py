# 14_3 - Corrective RAG: check the found statements first, then choose a source.
#   something useful found -> answer from the help centre
#   nothing useful         -> search the web instead of guessing
# Self-RAG (14_2) checks the ANSWER. Corrective RAG checks what the search FOUND.

import warnings
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langchain_tavily import TavilySearch

from shop_kb import search

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
web = TavilySearch(max_results=3)


class Grade(BaseModel):
    useful: bool


# Step 1 - Does one statement help answer the question?
def is_useful(question, statement):
    return llm.with_structured_output(Grade).invoke(
        f"Question: {question}\nStatement: {statement}\nDoes this statement help answer the question?"
    ).useful


# Step 2 - Answer from the given text only
def answer(question, text):
    return llm.invoke("Answer using ONLY this text. Be brief.\n\nText:\n" + "\n".join(text)
                      + f"\n\nQuestion: {question}").content


# Step 3 - Corrective RAG: grade what was found, fall back to the web if nothing is useful
def corrective_rag(question):
    found = search(question, k=3)
    useful = [s for s in found if is_useful(question, s)]
    print(f"[grade] {len(useful)} of {len(found)} statements are useful")
    if useful:
        print("[source] help centre")
        return answer(question, useful)
    print("[source] web search")
    return answer(question, [r["content"] for r in web.invoke({"query": question})["results"]])


# Step 4 - Two questions: one the help centre answers, one it does not
for question in ["Is delivery free if my order is Rs. 1,200?",
                 "What does a Logitech M240 wireless mouse cost in India?"]:
    print("\nQUESTION:", question)
    print("PLAIN RAG:", answer(question, search(question, k=3)))
    print("CORRECTIVE RAG:", corrective_rag(question))
