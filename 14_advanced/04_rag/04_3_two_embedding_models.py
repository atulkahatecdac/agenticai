# Swapping the embedding model.
# The same 48 shop FAQ questions go into two ChromaDB collections:
#   - all-MiniLM-L6-v2 (Hugging Face sentence-transformers, local, free) -> 384 numbers
#   - text-embedding-3-small (OpenAI API, paid per token)               -> 1536 numbers
# Then the same customer question is asked of both. Finally a query embedded with
# the WRONG model is sent - documents and queries must use the same model.

import csv
import os
import chromadb
from dotenv import load_dotenv
from chromadb.utils.embedding_functions import (
    OpenAIEmbeddingFunction, SentenceTransformerEmbeddingFunction)

load_dotenv(override=True)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(BASE_DIR, "faq.csv"), encoding="utf-8") as f:
    FAQ = list(csv.DictReader(f))

# Step 1: the two models
minilm = SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
openai_small = OpenAIEmbeddingFunction(api_key=os.environ["OPENAI_API_KEY"], model_name="text-embedding-3-small")

# Step 2: one collection per model, same questions
client = chromadb.EphemeralClient()      # in memory: nothing is written to disk
collections = {}
for name, model in [("MiniLM", minilm), ("OpenAI", openai_small)]:
    col = client.create_collection(f"faq_{name}", embedding_function=model)
    col.add(ids=[row["id"] for row in FAQ], documents=[row["question"] for row in FAQ])
    size = len(col.get(ids=["1"], include=["embeddings"])["embeddings"][0])
    print(f"{name}: {col.count()} questions, {size} numbers per question")
    collections[name] = col

# Step 3: the same question, asked of both
question = "I want my money back"
print(f'\nCustomer: "{question}"')
for name, col in collections.items():
    hits = col.query(query_texts=[question], n_results=3)
    print(f"  {name}")
    for text, distance in zip(hits["documents"][0], hits["distances"][0]):
        print(f"     {distance:.2f}  {text}")

# Step 4: the rule - a MiniLM query (384 numbers) against OpenAI vectors (1536 numbers)
wrong_query = minilm(["When will my order arrive?"])
try:
    collections["OpenAI"].query(query_embeddings=wrong_query, n_results=1)
except Exception as error:
    print(f"\nMiniLM query against the OpenAI collection -> {error}")
