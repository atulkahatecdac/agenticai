# 04_9e - RAG in a conversation.
# Follow-up questions like "And how long does that take?" mean nothing on their own, so the search fails.
# Fix: ask the LLM to rewrite the follow-up into a full question first, then search.

import os
import re
import chromadb
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv(override=True)
client = OpenAI()
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(BASE_DIR, "shop_policies.txt"), encoding="utf-8") as f:
    lines = [line.strip() for line in f if len(line.split()) > 2]     # skip the one-word headings
sentences = [s for line in lines for s in re.split(r"(?<=\.)\s+", line)]
store = chromadb.EphemeralClient().create_collection("policies")
store.add(ids=[str(i) for i in range(len(sentences))], documents=sentences)

# Step 1: The chat so far
history = [
    "Customer: I returned my mouse. Where will my refund go?",
    "Bot: Refunds go back to your original payment method.",
]
follow_up = "And how long does that take?"

# Step 2: Searching with the follow-up alone
print(f"Follow-up: {follow_up}")
print("Search with the follow-up alone finds:", store.query(query_texts=[follow_up], n_results=1)["documents"][0][0])

# Step 3: Rewrite it into a question that stands on its own
standalone = client.responses.create(
    model="gpt-4o-mini",
    instructions="Rewrite the customer's last message as one complete question that makes sense without "
                 "the chat. Return only the question.",
    input="\n".join(history) + f"\nCustomer: {follow_up}",
).output_text
print(f"\nRewritten: {standalone}")

# Step 4: Search with the rewritten question and answer
found = store.query(query_texts=[standalone], n_results=2)["documents"][0]
print("Search with the rewritten question finds:", found[0])
answer = client.responses.create(
    model="gpt-4o-mini",
    instructions="Answer in one sentence using ONLY the policy.",
    input="Policy:\n" + "\n".join(found) + f"\n\nQuestion: {standalone}",
).output_text
print(f"\nBot: {answer}")
