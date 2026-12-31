# 04_9d - Saying "I don't know".
# If nothing close is found, the bot should say so instead of inventing an answer.
# Two guards: a distance limit on the search, and an instruction to the model.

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

MAX_DISTANCE = 1.3       # found by trying a few questions: above this, the match is unrelated

questions = [
    "How long is the warranty on a laptop?",
    "Do you sell printers?",
    "Who is the CEO of the shop?",
]

for question in questions:
    print(f"\nQuestion: {question}")
    results = store.query(query_texts=[question], n_results=3)

    # Guard 1: keep only sentences that are close enough
    close = [doc for doc, dist in zip(results["documents"][0], results["distances"][0]) if dist < MAX_DISTANCE]
    print(f"  Closest distance: {results['distances'][0][0]:.2f} -> {len(close)} sentence(s) kept")
    if not close:
        print("  Answer: Sorry, I don't have that information. Please chat with our support team.")
        continue

    # Guard 2: tell the model to admit when the context does not answer the question
    answer = client.responses.create(
        model="gpt-4o-mini",
        instructions="Answer using ONLY the policy. If the policy does not answer the question, reply exactly: "
                     "Sorry, I don't have that information. Please chat with our support team.",
        input="Policy:\n" + "\n".join(close) + f"\n\nQuestion: {question}",
    ).output_text
    print(f"  Answer: {answer}")
