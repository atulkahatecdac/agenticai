# 12_1 - Self-reflection: write -> critique -> rewrite, until the reply is good enough.
# Asha Rao's mouse stopped working. A writer drafts a reply, a stricter critic
# scores it against a checklist, and the writer rewrites it - at most 3 rounds.

import warnings
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

writer = ChatOpenAI(model="gpt-4o-mini", temperature=0.7)
critic = ChatOpenAI(model="gpt-4o", temperature=0)        # a stronger model checks the work
GOOD_ENOUGH = 9
MAX_ROUNDS = 3

complaint = "Hi, I'm Asha Rao. The mouse I bought on 20 November has stopped working. Can I return it?"
FACTS = ("Today is 4 December 2026. Mouse: 6-month warranty, 7-day return period, both from delivery. "
         "Warranty claims: reply to this email with a photo of the mouse; a replacement ships within 3 working days.")

CHECKLIST = """
1. Apologises once, sincerely
2. Says clearly that the 7-day return period has passed, so a return is not possible
3. Says the mouse is still under the 6-month warranty
4. Gives the next step from the facts: reply with a photo, replacement within 3 working days
5. Under 80 words, friendly, signed "The Shop Team", no made-up names, emails or phone numbers
"""


# Step 1 - The shape of a critique
class Critique(BaseModel):
    score: int      # 1-10
    fixes: str      # what to change, in one or two sentences


# Step 2 - First draft
reply = writer.invoke(f"Facts: {FACTS}\nWrite a short reply to this customer: {complaint}").content
print("DRAFT 1:", reply)

# Step 3 - Critique and rewrite until it is good enough
for round_number in range(1, MAX_ROUNDS + 1):
    critique = critic.with_structured_output(Critique).invoke(
        f"Score this support reply from 1 to 10 against the checklist. Be strict.\n"
        f"Checklist:{CHECKLIST}\nFacts: {FACTS}\nCustomer: {complaint}\nReply: {reply}"
    )
    print(f"\nCRITIQUE {round_number}: score {critique.score}/10 - {critique.fixes}")
    if critique.score >= GOOD_ENOUGH or round_number == MAX_ROUNDS:
        break           # stop on a scored reply, so the final reply has always been checked
    reply = writer.invoke(
        f"Facts: {FACTS}\nCustomer: {complaint}\nYour reply: {reply}\nRewrite it. Fix this: {critique.fixes}"
    ).content
    print(f"\nDRAFT {round_number + 1}:", reply)

print("\nFINAL REPLY:", reply)
