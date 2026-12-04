# 14_6 - Multi-hop: some answers need a chain of facts from different statements.
# One search finds what looks like the question, and cannot tell that a fact is missing.
# Multi-hop loops: search -> "what is still missing?" -> search for that -> ... -> answer

import warnings
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

from shop_kb import search

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
MAX_HOPS = 4


class NextStep(BaseModel):
    done: bool         # enough facts to answer the whole question?
    next_search: str   # a search for the ONE fact still missing ("" if done)


def answer(question, facts):
    return llm.invoke("Answer using ONLY these facts, and show how you add up the days. "
                      "Be brief.\n\nFacts:\n" + "\n".join(facts)
                      + f"\n\nQuestion: {question}").content


question = ("I bought my laptop on EMI and returned it. It reached your warehouse today. "
            "At most how many working days until the remaining EMIs are cancelled?")
print("QUESTION:", question)

# Step 1 - Before: one search
print("\nONE SEARCH:", answer(question, search(question, k=3)))

# Step 2 - After: search, ask what is missing, search for that (at most 4 hops)
facts, query = [], question
for hop in range(1, MAX_HOPS + 1):
    new = [s for s in search(query, k=3) if s not in facts]
    facts += new
    print(f"\n[hop {hop}] searched: {query}")
    for s in new:
        print("   +", s)
    step = llm.with_structured_output(NextStep).invoke(
        f"Question: {question}\n\nFacts so far:\n" + "\n".join(facts)
        + "\n\nCan the whole question be answered from these facts? If not, give a search "
          "for the ONE fact still missing.")
    if step.done or not new:
        break
    query = step.next_search

print("\nMULTI-HOP:", answer(question, facts))
