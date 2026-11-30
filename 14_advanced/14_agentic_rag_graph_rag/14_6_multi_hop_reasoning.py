# Multi-hop reasoning: some answers need SEVERAL facts from different documents.
#
# One search returns chunks that look like the question, and can't tell that
# a fact is missing. Multi-hop loops instead:
#   search -> "what is still missing?" -> search for that -> ... -> answer

import warnings

from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

from policy_kb import search

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
MAX_HOPS = 4


class NextStep(BaseModel):
    done: bool        # enough facts to answer every part of the question?
    next_search: str  # a search for the ONE fact still missing ("" if done)


def answer(question, facts):
    return llm.invoke(
        "Answer using ONLY the context. If the question gives a time or number, check it "
        "against the rule. Be brief.\n\nContext:\n" + "\n".join(facts)
        + f"\n\nQuestion: {question}"
    ).content


question = ("I had an emergency admission at a network hospital and told my insurer 20 hours "
            "after admission. Will my cashless claim be accepted, who processes it, and how "
            "long will settlement take?")
print("QUESTION:", question)

# BEFORE: one search
print("\nONE SEARCH:", answer(question, search(question, k=3)))

# AFTER: several hops
facts, query = [], question
for hop in range(1, MAX_HOPS + 1):
    new = [d for d in search(query, k=2) if d not in facts]
    facts += new
    print(f"\n[hop {hop}] searched: {query}")
    for d in new:
        print("   +", d)

    step = llm.with_structured_output(NextStep).invoke(
        f"Question: {question}\n\nFacts so far:\n" + "\n".join(facts)
        + "\n\nCan every part of the question be answered from these facts? "
        "If not, give a search for the ONE missing fact."
    )
    if step.done or not new:
        break
    query = step.next_search

print("\nMULTI-HOP:", answer(question, facts))
