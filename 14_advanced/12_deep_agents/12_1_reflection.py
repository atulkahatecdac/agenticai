# Self-reflection: write -> critique -> rewrite, until the reply is good enough.
# A support agent drafts a reply to an upset customer. A critic scores it
# against a short checklist. If the score is below 9, the agent rewrites it
# using the critique - at most 3 rounds.

import warnings
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

writer = ChatOpenAI(model="gpt-4o-mini", temperature=0.7)
critic = ChatOpenAI(model="gpt-4o", temperature=0)
GOOD_ENOUGH = 9
MAX_ROUNDS = 3

complaint = "My blender arrived with a cracked jug. I need it for my daughter's party on Saturday!"
POLICY = "Damaged items: free replacement shipped within 1 working day, or a full refund."

CHECKLIST = """
1. Apologises once, sincerely
2. States the policy correctly (replacement in 1 working day, or a full refund)
3. Offers a clear next step for the customer
4. Says the replacement will arrive before Saturday, or offers the refund if it can't
5. Under 80 words, friendly, no placeholders like [Name], no promises the policy doesn't make
"""


# 1. The shape of a critique
class Critique(BaseModel):
    score: int      # 1-10
    fixes: str      # what to change, in one or two sentences


# 2. First draft
reply = writer.invoke(f"Policy: {POLICY}\nWrite a short reply to this customer: {complaint}").content
print("DRAFT 1:", reply)

# 3. Critique and rewrite until it is good enough
for round_number in range(1, MAX_ROUNDS + 1):
    critique = critic.with_structured_output(Critique).invoke(
        f"Score this support reply from 1 to 10 against the checklist. Be strict.\n"
        f"Checklist:{CHECKLIST}\nPolicy: {POLICY}\nCustomer: {complaint}\nReply: {reply}"
    )
    print(f"\nCRITIQUE {round_number}: score {critique.score}/10 - {critique.fixes}")
    if critique.score >= GOOD_ENOUGH:
        break
    reply = writer.invoke(
        f"Policy: {POLICY}\nCustomer: {complaint}\nYour reply: {reply}\n"
        f"Rewrite it. Fix this: {critique.fixes}"
    ).content
    print(f"\nDRAFT {round_number + 1}:", reply)

print("\nFINAL REPLY:", reply)
