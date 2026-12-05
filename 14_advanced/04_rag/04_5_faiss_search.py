# The shop FAQ in FAISS, with three index types.
# FAISS is a search library, not a database: you embed the questions yourself,
# FAISS stores only the vectors, and a search returns ROW NUMBERS -
# you look the question and answer up in your own data.
#   Flat  - exact: compares the query with every vector
#   IVF   - splits the vectors into groups, then searches only the nearest groups
#   HNSW  - hops through a graph of neighbours (what ChromaDB uses)

import csv
import os
import faiss
from sentence_transformers import SentenceTransformer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(BASE_DIR, "faq.csv"), encoding="utf-8") as f:
    FAQ = list(csv.DictReader(f))

# Step 1: you embed (ChromaDB did this for you)
model = SentenceTransformer("all-MiniLM-L6-v2")
vectors = model.encode([row["question"] for row in FAQ])     # 48 rows x 384 numbers
size = vectors.shape[1]

# Step 2: three indexes over the same vectors
flat = faiss.IndexFlatL2(size)

ivf = faiss.IndexIVFFlat(faiss.IndexFlatL2(size), size, 4)   # 4 groups
ivf.train(vectors)          # IVF must learn the groups first
ivf.nprobe = 2              # search the 2 nearest groups

hnsw = faiss.IndexHNSWFlat(size, 32)   # up to 32 neighbours per vector

for index in [flat, ivf, hnsw]:
    index.add(vectors)
print(f"{flat.ntotal} vectors of {size} numbers in each index\n")

# Step 3: search all three - FAISS returns distances and row numbers
question = "My parcel hasn't come yet - where is it?"
query = model.encode([question])
print(f'Customer: "{question}"')
for name, index in [("Flat", flat), ("IVF", ivf), ("HNSW", hnsw)]:
    distances, rows = index.search(query, 3)
    found = [FAQ[r]["question"] for r in rows[0]]       # you look up the text
    print(f"  {name:<5}{found}")

# Step 4: the answer, looked up from the best row
distances, rows = flat.search(query, 1)
print(f"\nBest match (distance {distances[0][0]:.2f}): {FAQ[rows[0][0]]['answer']}")
