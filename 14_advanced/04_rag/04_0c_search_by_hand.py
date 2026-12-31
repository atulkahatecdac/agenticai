# 04_0c - Search by meaning, by hand (no database yet).
# Embed all 48 FAQ questions once, then find the closest ones for a customer's question.
# A keyword search on the same question finds nothing useful - search by meaning does.

import csv
import os
import numpy as np
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Step 1: Load the shop FAQ (48 questions with answers)
with open(os.path.join(BASE_DIR, "faq.csv"), encoding="utf-8") as f:
    faq = list(csv.DictReader(f))
questions = [row["question"] for row in faq]

# Step 2: Embed every FAQ question once (length-1 vectors, so a dot product is the cosine)
faq_vectors = model.encode(questions, normalize_embeddings=True)

# Step 3: The customer's question
customer = "My parcel hasn't come yet - where is it?"
print(f'Customer: "{customer}"')

# Step 4: Keyword search - count the words the two questions share
print("\n--- 1. Keyword search ---")
customer_words = set(customer.lower().replace("?", "").split())
scores = [len(customer_words & set(q.lower().replace("?", "").split())) for q in questions]
for i in np.argsort(scores)[::-1][:3]:
    print(f"  {scores[i]} shared word(s)  {questions[i]}")

# Step 5: Semantic search - embed the question and compare with every FAQ vector
print("\n--- 2. Semantic search ---")
customer_vector = model.encode(customer, normalize_embeddings=True)
similarities = faq_vectors @ customer_vector
for i in np.argsort(similarities)[::-1][:3]:
    print(f"  {similarities[i]:.2f}  {questions[i]}")

best = int(np.argmax(similarities))
print(f"\nAnswer: {faq[best]['answer']}")
