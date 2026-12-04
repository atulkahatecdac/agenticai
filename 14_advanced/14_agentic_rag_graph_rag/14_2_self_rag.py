# 14_2 - Self-RAG: check the answer before giving it.
#   search -> write a draft -> a stronger model checks it -> if something is missing,
#   search for it and rewrite
# This catches answers that sound right but say more than the found text backs up.

import warnings
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

from shop_kb import search

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
checker = ChatOpenAI(model="gpt-4o", temperature=0)    # a stronger model checks the answer
MAX_REWRITES = 2


class Check(BaseModel):
    ok: bool              # is every claim backed by the found text?
    missing_search: str   # if not ok: a search for the fact the answer needs


def write(question, found):
    return llm.invoke("Answer the shop customer using ONLY this text.\n\nText:\n" + "\n".join(found)
                      + f"\n\nQuestion: {question}").content


# Step 1 - Search, then write a draft (this is plain RAG)
question = "My keyboard stopped working after I spilled tea on it. It is 3 months old. Will you replace it for free?"
found = search(question, k=3)
print("FOUND:\n" + "\n".join(f"  - {s}" for s in found))
answer = write(question, found)
print("\nDRAFT:", answer)

# Step 2 - Check the draft; if a fact is missing, search for it and rewrite (at most 2 times)
for attempt in range(MAX_REWRITES):
    check = checker.with_structured_output(Check).invoke(
        f"Question: {question}\n\nText:\n" + "\n".join(found) + f"\n\nAnswer:\n{answer}\n\n"
        "ok=True if every claim in the answer is backed by the text (leaving out details is fine). "
        "ok=False if it states anything the text does not say for THIS customer's situation; "
        "then give a search (under 10 words) for the fact that is missing.")
    print(f"\nCHECK: ok={check.ok}" + ("" if check.ok else f" - search for: {check.missing_search}"))
    if check.ok:
        break
    new = [s for s in search(check.missing_search, k=2) if s not in found]
    print("FOUND MORE:\n" + "\n".join(f"  + {s}" for s in new))
    found += new
    answer = write(question, found)
    print("REWRITE:", answer)

print("\nFINAL ANSWER:", answer)
