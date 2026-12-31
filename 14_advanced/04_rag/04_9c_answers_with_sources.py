# 04_9c - Answers with sources.
# Number each retrieved chunk and ask the model to cite the numbers it used.
# The customer (or a checker) can then see where each fact came from.

import os
import chromadb
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv(override=True)
client = OpenAI()
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Step 1: Store the policy - one paragraph per chunk, with its heading as the source name
with open(os.path.join(BASE_DIR, "shop_policies.txt"), encoding="utf-8") as f:
    paragraphs = [p.strip() for p in f.read().split("\n\n") if p.strip()]
store = chromadb.EphemeralClient().create_collection("policies")
store.add(ids=[str(i) for i in range(len(paragraphs))], documents=paragraphs,
          metadatas=[{"source": p.split("\n")[0]} for p in paragraphs])

# Step 2: Retrieve 3 paragraphs and number them
question = "My mouse has stopped working. How long is its warranty, and how do I make a claim?"
results = store.query(query_texts=[question], n_results=3)
numbered = "\n\n".join(f"[{i + 1}] {text}" for i, text in enumerate(results["documents"][0]))

# Step 3: Ask for an answer that cites the numbers
answer = client.responses.create(
    model="gpt-4o-mini",
    instructions="Answer using ONLY the numbered sources. After each fact, add the source number "
                 "in square brackets, like [2]. Keep it to 2-3 sentences.",
    input=f"Sources:\n{numbered}\n\nQuestion: {question}",
).output_text

print(f"Question: {question}\n\nAnswer: {answer}\n\nSources:")
for i, meta in enumerate(results["metadatas"][0]):
    print(f"  [{i + 1}] {meta['source']} section")
