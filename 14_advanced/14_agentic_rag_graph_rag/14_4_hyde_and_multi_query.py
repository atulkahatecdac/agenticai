# 14_4 - Better searches: change the question before searching.
# Customers write casually; the help centre is written formally, so plain search
# can miss the right statement. Two fixes:
#   HyDE        - ask the LLM for a FAKE answer in help-centre style, and search with that
#   Multi-query - ask the LLM for 3 rewordings, search with each, merge the results

import warnings
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

from shop_kb import search

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

question = "My mouse keeps disconnecting. Is that something you fix for free?"
print("QUESTION:", question)

# Step 1 - Plain search with the question itself
plain = search(question)
print("\nPLAIN SEARCH:\n" + "\n".join(f"  - {s}" for s in plain))

# Step 2 - HyDE: search with a made-up answer (it does not have to be right)
fake = llm.invoke("Write the one sentence of an electronics shop's warranty and returns policy that "
                  "would answer this question. Use formal policy wording, not a reply to the customer.\n"
                  + question).content
print("\nFAKE ANSWER:", fake)
print("HyDE SEARCH:\n" + "\n".join(f"  - {s}" for s in search(fake)))


# Step 3 - Multi-query: search with 3 rewordings and merge, without duplicates
class Rewordings(BaseModel):
    questions: list[str]

rewordings = llm.with_structured_output(Rewordings).invoke(
    "Reword this question 3 ways, in the formal words of a shop's warranty and returns policy:\n"
    + question).questions
print("\nREWORDINGS:\n" + "\n".join(f"  - {q}" for q in rewordings))

merged = []
for q in [question] + rewordings:
    for s in search(q):
        if s not in merged:
            merged.append(s)
print(f"MULTI-QUERY: {len(merged)} different statements; new ones:")
print("\n".join(f"  - {s}" for s in merged if s not in plain))
