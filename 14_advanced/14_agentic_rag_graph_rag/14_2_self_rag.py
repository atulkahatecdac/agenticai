# Self-RAG: the system checks its OWN answer before giving it.
#
#   retrieve -> write a draft -> check the draft -> rewrite if needed -> answer
#
# The check asks: is every claim backed by the context, and is the question fully answered?
# This catches answers that sound right but go beyond what the documents say.

import warnings

from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

from policy_kb import search

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
checker = ChatOpenAI(model="gpt-4o", temperature=0)    # a stronger model checks the answer
MAX_REWRITES = 2


class Check(BaseModel):
    ok: bool          # backed by the context AND answers the whole question?
    feedback: str     # what to fix if not ok


question = ("I've had my health insurance for 3 years. Will my pre-existing diabetes be "
            "covered now, and can I switch insurers without losing that benefit?")

context = "\n".join(search(question, k=3))
print("RETRIEVED:\n" + context)

prompt = ("Answer using ONLY the context. If the context doesn't say something, say so.\n\n"
          f"Context:\n{context}\n\nQuestion: {question}")
answer = llm.invoke(prompt).content
print("\nDRAFT:", answer)

for attempt in range(MAX_REWRITES):
    check = checker.with_structured_output(Check).invoke(
        f"Question: {question}\n\nContext:\n{context}\n\nAnswer:\n{answer}\n\n"
        "Check the answer strictly. ok=False if it states something as certain that the "
        "context only gives as a range or as 'usually', if any claim is not in the context, "
        "or if part of the question is unanswered. Give the feedback in one sentence."
    )
    print(f"\nCHECK: ok={check.ok} - {check.feedback}")
    if check.ok:
        break
    answer = llm.invoke(f"{prompt}\n\nFix this in your answer: {check.feedback}").content
    print("REWRITE:", answer)

print("\nFINAL ANSWER:", answer)
