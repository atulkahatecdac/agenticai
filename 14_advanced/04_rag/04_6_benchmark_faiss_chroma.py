# How fast is each index? 48 FAQ questions are too few to measure,
# so we make 50,000 vectors of 384 numbers (the size MiniLM gives),
# in 500 groups of similar vectors - like real embeddings, where texts on one topic sit close.
# For each index we measure:
#   build time, time per search, and accuracy (recall: how many of the TRUE
#   top 5 - from the exact Flat index - the index also found)

import time
import chromadb
import faiss
import numpy as np

COUNT, SIZE, QUERIES, TOP = 50_000, 384, 200, 5

# Step 1: the vectors, and questions to search with (all scaled to length 1, like MiniLM's)
rng = np.random.default_rng(42)
centres = rng.normal(size=(500, SIZE))
vectors = centres[rng.integers(0, 500, COUNT)] + rng.normal(scale=0.5, size=(COUNT, SIZE))
queries = centres[rng.integers(0, 500, QUERIES)] + rng.normal(scale=0.5, size=(QUERIES, SIZE))
vectors = (vectors / np.linalg.norm(vectors, axis=1, keepdims=True)).astype(np.float32)
queries = (queries / np.linalg.norm(queries, axis=1, keepdims=True)).astype(np.float32)


def report(name, build_seconds, search_seconds, found, truth):
    recall = np.mean([len(set(f) & set(t)) / TOP for f, t in zip(found, truth)])
    per_query_ms = search_seconds / QUERIES * 1000
    print(f"{name:<12} build {build_seconds:6.2f} s   search {per_query_ms:6.3f} ms/query   recall {recall:.0%}")


# Step 2: FAISS Flat - exact, the "truth" for recall
start = time.time()
flat = faiss.IndexFlatL2(SIZE)
flat.add(vectors)
build = time.time() - start
start = time.time()
_, truth = flat.search(queries, TOP)
report("FAISS Flat", build, time.time() - start, truth, truth)

# Step 3: FAISS HNSW - approximate graph search
start = time.time()
hnsw = faiss.IndexHNSWFlat(SIZE, 32)
hnsw.add(vectors)
hnsw.hnsw.efSearch = 64                  # how many neighbours to check per search: more = slower, more accurate
build = time.time() - start
start = time.time()
_, found = hnsw.search(queries, TOP)
report("FAISS HNSW", build, time.time() - start, found, truth)

# Step 4: ChromaDB - also HNSW, plus storage, ids and metadata
client = chromadb.EphemeralClient()
col = client.create_collection("benchmark")
start = time.time()
for i in range(0, COUNT, 5000):          # Chroma adds in batches
    col.add(ids=[str(n) for n in range(i, i + 5000)], embeddings=vectors[i:i + 5000])
build = time.time() - start
start = time.time()
hits = col.query(query_embeddings=queries, n_results=TOP)
found = [[int(id_) for id_ in ids] for ids in hits["ids"]]
report("ChromaDB", build, time.time() - start, found, truth)
