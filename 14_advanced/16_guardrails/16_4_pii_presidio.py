# 16_4 - Personal data: Microsoft Presidio finds it and masks it, then a Guardrails AI validator uses
# Presidio to check the bot's reply. The customer's message reaches the LLM and the logs without the
# card number, phone or email - and the reply gets the real name back.

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from presidio_analyzer import AnalyzerEngine, Pattern, PatternRecognizer
from presidio_analyzer.nlp_engine import NlpEngineProvider
from presidio_anonymizer import AnonymizerEngine
from guardrails import Guard, OnFailAction
from guardrails.validators import FailResult, PassResult, Validator, register_validator

load_dotenv(override=True)
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# Step 1 - The analyzer: spaCy's small English model finds names; patterns find phones, emails, cards
nlp = NlpEngineProvider(nlp_configuration={
    "nlp_engine_name": "spacy", "models": [{"lang_code": "en", "model_name": "en_core_web_sm"}]}).create_engine()
analyzer = AnalyzerEngine(nlp_engine=nlp)

# Step 2 - Add our own recogniser: the shop's order numbers look like ORD-102
order_ids = PatternRecognizer(supported_entity="ORDER_ID", patterns=[Pattern("order", r"\bORD-\d+\b", 0.9)])
analyzer.registry.add_recognizer(order_ids)

ENTITIES = ["PERSON", "PHONE_NUMBER", "EMAIL_ADDRESS", "CREDIT_CARD", "ORDER_ID"]
anonymizer = AnonymizerEngine()

message = ("Hi, I'm Asha Rao. My mouse from order ORD-102 stopped working. Call me on +91 98201 45678 "
           "or mail asha.rao@example.com. Please refund it to my card 4111 1111 1111 1111.")

# Step 3 - Find the personal data
print("--- 1. What Presidio finds ---")
found = analyzer.analyze(text=message, entities=ENTITIES, language="en")
for item in sorted(found, key=lambda f: f.start):
    print(f"  {item.entity_type:14} {message[item.start:item.end]!r:30} score {item.score:.2f}")

# Step 4 - Mask it: each value becomes a label like <PERSON>
masked = anonymizer.anonymize(text=message, analyzer_results=found).text
print("\n--- 2. What the LLM and the logs see ---")
print(" ", masked)

# Step 5 - The LLM answers the masked message; we put the real name back only in the reply to Asha
reply = llm.invoke("You are a shop's support assistant. Mouse: warranty 6 months. Reply in 2 sentences, "
                   "address the customer as <PERSON>, and never repeat card numbers or phone numbers.\n\n"
                   f"Customer: {masked}").content
print("\n--- 3. The reply ---")
print("  From the LLM:  ", reply)
print("  Sent to Asha:  ", reply.replace("<PERSON>", "Asha Rao"))


# Step 6 - Presidio inside a Guardrails AI validator: mask any personal data left in a reply (on_fail FIX)
@register_validator(name="shop/detect-pii", data_type="string")
class DetectPII(Validator):
    def _validate(self, value, metadata):
        found = analyzer.analyze(text=value, entities=["PHONE_NUMBER", "EMAIL_ADDRESS", "CREDIT_CARD"], language="en")
        if found:
            masked = anonymizer.anonymize(text=value, analyzer_results=found).text
            return FailResult(error_message=f"Personal data: {[f.entity_type for f in found]}", fix_value=masked)
        return PassResult()


guard = Guard().use(DetectPII(on_fail=OnFailAction.FIX))
careless_reply = "Done! Refund sent to card 4111 1111 1111 1111. We'll call you on +91 98201 45678."
result = guard.validate(careless_reply)
print("\n--- 4. Guardrails AI + Presidio on a careless reply ---")
print("  Draft:", careless_reply)
print("  Sent: ", result.validated_output)
