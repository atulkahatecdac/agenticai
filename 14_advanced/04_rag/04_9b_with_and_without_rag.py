# 04_9b - The same question with and without RAG.
# Without RAG the model guesses from general knowledge of shops.
# With RAG it answers from our own policy.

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

questions = [
    "How long is the warranty on a mouse?",
    "Can I pay for a Rs 12,000 laptop in EMIs?",
]

for question in questions:
    # Step 1: Without RAG - just the question
    plain = client.responses.create(
        model="gpt-4o-mini",
        instructions="You are a shop's support assistant. Answer in one sentence.",
        input=question,
    ).output_text

    # Step 2: With RAG - the question plus the 3 closest policy sentences
    context = "\n".join(store.query(query_texts=[question], n_results=3)["documents"][0])
    grounded = client.responses.create(
        model="gpt-4o-mini",
        instructions="You are a shop's support assistant. Answer in one sentence, using ONLY the policy.",
        input=f"Policy:\n{context}\n\nQuestion: {question}",
    ).output_text

    print(f"\nQuestion: {question}")
    print(f"  Without RAG: {plain}")
    print(f"  With RAG:    {grounded}")
