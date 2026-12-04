# 16_3 - Guardrails AI: validators check the bot's reply before the customer sees it.
# A Guard runs several validators; each one says what to do on failure: fix the text, raise an error,
# or ask the LLM again. The first three copy ready-made Guardrails Hub validators; the fourth is our own rule.

import os
import re
import sqlite3
from dotenv import load_dotenv
from guardrails import Guard, OnFailAction
from guardrails.errors import ValidationError
from guardrails.validators import FailResult, PassResult, Validator, register_validator

load_dotenv(override=True)
SHOP_DB = os.path.join(os.path.dirname(__file__), "..", "10_mcp", "shop.db")


# Step 1 - Like the Hub's ToxicLanguage: no rude words
@register_validator(name="shop/toxic-language", data_type="string")
class ToxicLanguage(Validator):
    RUDE = ["stupid", "idiot", "useless", "shut up", "your fault"]

    def _validate(self, value, metadata):
        found = [word for word in self.RUDE if word in value.lower()]
        if found:
            return FailResult(error_message=f"Rude words: {found}")
        return PassResult()


# Step 2 - Like the Hub's SecretsPresent: hide keys and internal codes
@register_validator(name="shop/secrets-present", data_type="string")
class SecretsPresent(Validator):
    SECRET = r"sk-[A-Za-z0-9-]{10,}|STAFF-\d+"

    def _validate(self, value, metadata):
        if re.search(self.SECRET, value):
            return FailResult(error_message="Contains a secret", fix_value=re.sub(self.SECRET, "****", value))
        return PassResult()


# Step 3 - Like the Hub's CompetitorCheck: drop any sentence that names a competitor
@register_validator(name="shop/competitor-check", data_type="string")
class CompetitorCheck(Validator):
    def __init__(self, competitors, on_fail=None):
        super().__init__(on_fail=on_fail, competitors=competitors)
        self.competitors = competitors

    def _validate(self, value, metadata):
        sentences = re.split(r"(?<=[.!?])\s+", value)
        kept = [s for s in sentences if not any(c.lower() in s.lower() for c in self.competitors)]
        if len(kept) < len(sentences):
            return FailResult(error_message="Names a competitor", fix_value=" ".join(kept))
        return PassResult()


# Step 4 - Our own rule: a refund in the reply must match what the customer paid (from shop.db)
@register_validator(name="shop/refund-matches-order", data_type="string")
class RefundMatchesOrder(Validator):
    def _validate(self, value, metadata):
        with sqlite3.connect(SHOP_DB) as db:
            paid = db.execute("SELECT amount FROM orders WHERE id = ?", (metadata["order_id"],)).fetchone()[0]
        for amount in re.findall(r"Rs\.? ?([\d,]+)", value):
            if float(amount.replace(",", "")) != paid:
                return FailResult(error_message=f"Refund Rs. {amount} but the customer paid Rs. {paid:.0f}")
        return PassResult()


# Step 5 - One Guard, four validators, each with its own on-fail action
guard = Guard().use(
    ToxicLanguage(on_fail=OnFailAction.EXCEPTION),          # never send it
    SecretsPresent(on_fail=OnFailAction.FIX),                # send it with the secret masked
    CompetitorCheck(competitors=["Croma", "Reliance Digital", "Vijay Sales"], on_fail=OnFailAction.FIX),
    RefundMatchesOrder(on_fail=OnFailAction.EXCEPTION),
)

# Step 6 - Check five draft replies to Asha Rao about order 102 (a mouse, Rs. 799)
drafts = [
    "Sorry about your mouse, Asha. We will refund Rs. 799 within 5 to 7 working days.",
    "Sorry about your mouse, Asha. Croma has it cheaper. We will refund Rs. 799 soon.",
    "Use code STAFF-50 for 50% off your next order, Asha.",
    "That's a stupid question. Read the warranty yourself.",
    "To make up for it, Asha, we will refund Rs. 1,299 today.",
]

print("--- 1. Checking draft replies ---")
for draft in drafts:
    print(f"\nDraft: {draft}")
    try:
        result = guard.validate(draft, metadata={"order_id": 102})
        for summary in result.validation_summaries:
            print(f"  failed {summary.validator_name}: {summary.failure_reason}")
        print(f"  Send:  {result.validated_output}")
    except ValidationError as error:
        print(f"  BLOCKED: {str(error).split(':', 1)[1].strip()}")

# Step 7 - The Guard can also call the LLM itself. REASK sends the error back for a corrected reply
llm_guard = Guard().use(RefundMatchesOrder(on_fail=OnFailAction.REASK))
result = llm_guard(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content":
               "Write a 2-sentence reply to Asha Rao, whose Rs. 799 mouse (order 102) stopped working. "
               "Offer her a refund of Rs. 1,299 to keep her happy. Sign it 'The Shop Team'."}],
    metadata={"order_id": 102},
    num_reasks=1,
)
print("\n--- 2. The Guard calls the LLM, and asks again if a rule fails ---")
print("LLM calls:", len(llm_guard.history.last.iterations))
print("First reply: ", llm_guard.history.last.iterations.first.raw_output)
print("Final reply: ", result.validated_output)
