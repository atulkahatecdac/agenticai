# Better queries: rewrite the question before searching.
#
# A customer's casual question often uses different words from the formal policy text,
# so a plain vector search can miss the right statement. Two fixes:
#   HyDE        - ask the LLM for a FAKE answer in policy style, and search with that
#   Multi-query - ask the LLM for several rephrasings, search with each, merge the results

import warnings

from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

from policy_kb import search

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

question = ("I used up my whole cover in March. Is there any money left for a "
            "new illness in June?")
print("QUESTION:", question)


def show(title, docs):
    print(f"\n{title}")
    for d in docs:
        print("  -", d)


# 1. Plain search with the question itself
plain = search(question)
show("PLAIN SEARCH:", plain)

# 2. HyDE: search with a hypothetical answer (it doesn't have to be correct)
fake_answer = llm.invoke(
    "Write one sentence from a health insurance policy document describing the policy "
    f"feature that answers this customer's question: {question}"
).content
print("\nHYPOTHETICAL ANSWER:", fake_answer)
show("HyDE SEARCH:", search(fake_answer))


# 3. Multi-query: search with several rephrasings and merge
class Rephrasings(BaseModel):
    queries: list[str]


rephrasings = llm.with_structured_output(Rephrasings).invoke(
    f"Rewrite this question 3 ways, using the terms a health insurance policy document would use: {question}"
).queries
print("\nREPHRASINGS:\n" + "\n".join(f"  - {q}" for q in rephrasings))

merged = []
for q in [question] + rephrasings:
    for doc in search(q):
        if doc not in merged:          # the same document often comes back more than once
            merged.append(doc)
show(f"MULTI-QUERY: {len(merged)} unique results, these are NEW compared with the plain search:",
     [d for d in merged if d not in plain])
