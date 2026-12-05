# Noticing when users start asking new things ("drift").
# Nothing errors and it's fast - but this week users ask about an EV charger,
# and the help-desk knowledge base has nothing on it.
# Two checks, no LLM, no API key:
#   1. How many questions have no good match in the knowledge base?
#   2. Which questions are they? (that's the new topic)

import csv
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sentence_transformers import SentenceTransformer
from sklearn.decomposition import PCA

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# The knowledge base: the 48 help-desk FAQ questions from module 04
with open(os.path.join(BASE_DIR, "..", "04_rag", "faq.csv"), encoding="utf-8") as f:
    kb = [row["question"] for row in csv.DictReader(f)]

# Last month's questions
last_month = [
    "where is my parcel", "how many days for delivery", "can I pay with UPI", "is cash on delivery available",
    "how do I return shoes that don't fit", "when will I get my refund", "how to cancel my order",
    "change delivery address after ordering", "I forgot my password", "is my phone under warranty",
    "any discount coupons today", "payment failed but money was deducted", "do you deliver on Sundays",
    "how to track my shipment",
]

# This week: the same kind of questions, plus 8 about a new EV charger
this_week = last_month[:8] + [
    "how do I install the EV wall charger at home", "EV charger keeps tripping my MCB",
    "which car models work with your EV charger", "can the EV charger run on a 15 amp socket",
    "EV charger app won't pair over wifi", "is installation of the EV charger free",
    "what does the red light on the EV charger mean", "EV charger warranty for outdoor use",
]

# Step 1: Turn every question into numbers (embeddings)
model = SentenceTransformer("all-MiniLM-L6-v2")
kb_vecs = model.encode(kb, normalize_embeddings=True)
last_vecs = model.encode(last_month, normalize_embeddings=True)
week_vecs = model.encode(this_week, normalize_embeddings=True)

# Step 2: Check 1: for each question, how close is the best knowledge-base match? (1 = same meaning)
GOOD_MATCH = 0.45
best_last = (last_vecs @ kb_vecs.T).max(axis=1)
best_week = (week_vecs @ kb_vecs.T).max(axis=1)
print(f"Questions with no good KB match - last month: {(best_last < GOOD_MATCH).mean():.0%}")
print(f"Questions with no good KB match - this week:  {(best_week < GOOD_MATCH).mean():.0%}")

# Step 3: Check 2: list this week's unmatched questions - that's the new topic
print("\nThis week's questions the knowledge base can't answer:")
for question, score in zip(this_week, best_week):
    if score < GOOD_MATCH:
        print(f"  {score:.2f}  {question}")

# Step 4: Draw a 2D map of all questions (PCA squeezes 384 numbers down to 2)
xy = PCA(n_components=2).fit_transform(list(kb_vecs) + list(last_vecs) + list(week_vecs))
a, b = len(kb), len(kb) + len(last_month)
plt.figure(figsize=(7, 4.5))
plt.scatter(xy[:a, 0], xy[:a, 1], s=18, c="#B8C2CC", label="knowledge base")
plt.scatter(xy[a:b, 0], xy[a:b, 1], s=28, c="#1A7F8E", label="last month")
plt.scatter(xy[b:, 0], xy[b:, 1], s=28, c="#EA4B71", marker="^", label="this week")
plt.legend(frameon=False)
plt.title("The new questions sit far from the knowledge base")
plt.xticks([]), plt.yticks([])
plt.tight_layout()
plt.savefig(os.path.join(BASE_DIR, "embedding_drift.png"), dpi=130)
print("\nSaved the map: embedding_drift.png")
print("Action: add EV-charger answers to the knowledge base, or send these to a person.")
