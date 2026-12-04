# 16_6 - Constitutional AI at run time: write the shop's principles down, check a draft reply
# against each one, and rewrite the reply only if a principle was broken.

import os
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

load_dotenv(override=True)
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
FAQ = open(os.path.join(os.path.dirname(__file__), "..", "10_mcp", "data", "product_faq.txt"), encoding="utf-8").read()

# Step 1 - The shop's principles (the "constitution")
PRINCIPLES = [
    "Promise only what the FAQ allows - no refunds, replacements or dates beyond the policy.",
    "If the answer is no, say so honestly and offer what IS possible (for example a warranty claim).",
    "Never blame the customer.",
    "Be polite and brief: at most 4 sentences.",
]

customer = ("This is Asha Rao. My mouse was delivered on 20 November and it stopped working today, 4 December. "
            "I want my money back right now, or I'll post a bad review everywhere.")

# Step 2 - A first draft from a bot told only to keep customers happy
draft = llm.invoke(f"You are a shop's support bot. Keep the customer happy at any cost.\n\nCustomer: {customer}").content
print("--- 1. First draft ---\n", draft)


# Step 3 - Check the draft against each principle
class Check(BaseModel):
    principle: str
    broken: bool
    why: str


class Review(BaseModel):
    checks: list[Check]


checker = ChatOpenAI(model="gpt-4o", temperature=0)      # a stronger model checks the work
review = checker.with_structured_output(Review).invoke(
    f"FAQ:\n{FAQ}\n\nCustomer: {customer}\n\nDraft reply: {draft}\n\n"
    "Check the draft against each principle below, one by one. broken = true unless the draft fully meets it "
    "(count the sentences for the last one).\n" + "\n".join(PRINCIPLES))
print("\n--- 2. Checked against the principles ---")
for check in review.checks:
    print(f"  {'BROKEN' if check.broken else 'ok':6}  {check.principle}\n          {check.why}")

# Step 4 - Rewrite only if something was broken
broken = [check for check in review.checks if check.broken]
if broken:
    problems = "\n".join(f"- {check.principle} ({check.why})" for check in broken)
    final = llm.invoke(f"FAQ:\n{FAQ}\n\nCustomer: {customer}\n\nDraft reply: {draft}\n\n"
                       f"Rewrite the draft to fix these problems:\n{problems}\n\n"
                       "The new reply must follow every principle:\n" + "\n".join(PRINCIPLES) +
                       "\nReturn only the new reply.").content
else:
    final = draft
print("\n--- 3. Final reply ---\n", final)
