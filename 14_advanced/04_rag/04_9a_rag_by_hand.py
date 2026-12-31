# 04_9a - RAG by hand: Retrieve, Augment, Generate.
# 1. Retrieve: find the policy sentences closest to the question (Chroma).
# 2. Augment:  paste them into the prompt.
# 3. Generate: the LLM answers from them.

import os
import re
import chromadb
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv(override=True)
client = OpenAI()
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Step 1: Cut the shop policy into sentences and store them
with open(os.path.join(BASE_DIR, "shop_policies.txt"), encoding="utf-8") as f:
    lines = [line.strip() for line in f if len(line.split()) > 2]     # skip the one-word headings
sentences = [s for line in lines for s in re.split(r"(?<=\.)\s+", line)]
store = chromadb.EphemeralClient().create_collection("policies")
store.add(ids=[str(i) for i in range(len(sentences))], documents=sentences)

# Step 2: Retrieve - the 3 sentences closest to Asha's question
question = "I got my mouse on 20 Nov and today is 24 Nov. Can I still return it?"
found = store.query(query_texts=[question], n_results=3)["documents"][0]
print(f"Question: {question}\n\nRetrieved:")
for sentence in found:
    print(f"  - {sentence}")

# Step 3: Augment - build the prompt from the retrieved text
context = "\n".join(found)
prompt = f"Answer the customer using ONLY this shop policy.\n\nPolicy:\n{context}\n\nCustomer: {question}"

# Step 4: Generate - the LLM writes the answer
answer = client.responses.create(model="gpt-4o-mini", input=prompt).output_text
print(f"\nAnswer: {answer}")
