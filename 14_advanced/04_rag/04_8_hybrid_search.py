# Hybrid search on the shop FAQ: keyword search + meaning search, combined.
#   keyword:  BM25 over question + answer - exact words, codes and short forms
#             ("NEFT", "COD"), which often appear only in the answer
#   meaning:  embeddings of the questions (as in every 04 script) -
#             finds the same meaning in different words
#   combine:  1. weighted average of the two scores, 2. Reciprocal Rank Fusion (RRF)

import csv
import os
import numpy as np
from rank_bm25 import BM25Okapi
from sentence_transformers import SentenceTransformer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(BASE_DIR, "faq.csv"), encoding="utf-8") as f:
    FAQ = list(csv.DictReader(f))
questions = [row["question"] for row in FAQ]


# Step 1: keyword search with BM25 - counts matching words, rare words count more.
# Very common words ("my", "for") match almost everything, so we skip them.
SKIP = {"a", "an", "the", "i", "my", "me", "for", "to", "of", "in", "on", "and", "or",
        "is", "it", "do", "can", "how", "what", "your", "you", "we", "our", "by"}

def words(text):
    text = text.lower().replace("?", " ").replace(",", " ").replace(".", " ")
    return [word for word in text.split() if word not in SKIP]

bm25 = BM25Okapi([words(row["question"] + " " + row["answer"]) for row in FAQ])

def keyword_scores(query):
    return bm25.get_scores(words(query))


# Step 2: meaning search with embeddings (cosine similarity)
model = SentenceTransformer("all-MiniLM-L6-v2")
faq_vectors = model.encode(questions, normalize_embeddings=True)

def meaning_scores(query):
    return faq_vectors @ model.encode(query, normalize_embeddings=True)


# Step 3a: weighted average - first scale both scores to 0..1, then blend
def scale(scores):
    low, high = scores.min(), scores.max()
    return (scores - low) / (high - low) if high > low else scores * 0

def weighted(query, alpha=0.5):          # alpha = how much weight meaning gets
    return alpha * scale(meaning_scores(query)) + (1 - alpha) * scale(keyword_scores(query))


# Step 3b: Reciprocal Rank Fusion - only the ranks count: 1 / (60 + rank) from each list.
# Each method puts forward its own top 10 (and only real matches, score above 0).
def rrf(query, k=60):
    total = np.zeros(len(FAQ))
    for scores in [keyword_scores(query), meaning_scores(query)]:
        top10 = [row for row in np.argsort(scores)[::-1][:10] if scores[row] > 0]
        for rank, row in enumerate(top10, start=1):
            total[row] += 1 / (k + rank)
    return total


# Step 4: three questions, four ways - print the top answer of each
def best(scores):
    if scores.max() <= 0:
        return "(no match)"
    return questions[int(np.argmax(scores))]

for query in ["How do I cancel my order?", "a bill for my company", "NEFT"]:
    print(f'\nCustomer: "{query}"')
    print(f"  keyword only : {best(keyword_scores(query))}")
    print(f"  meaning only : {best(meaning_scores(query))}")
    print(f"  50/50 blend  : {best(weighted(query))}")
    print(f"  RRF          : {best(rrf(query))}")
