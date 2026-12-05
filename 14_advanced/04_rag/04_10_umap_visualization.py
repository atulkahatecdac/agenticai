# A 2D map of the shop FAQ.
# Each of the 48 questions becomes 384 numbers; UMAP squeezes them into 2 numbers
# so we can plot them and SEE whether shipping, payments, returns ... questions
# form their own groups. The numbers on the plot are the FAQ ids.

import os
import pandas as pd
import matplotlib.pyplot as plt
import umap
from sentence_transformers import SentenceTransformer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
df = pd.read_csv(os.path.join(BASE_DIR, "faq.csv"))

# Step 1: embed the questions (as in every 04 script)
model = SentenceTransformer("all-MiniLM-L6-v2")
vectors = model.encode(df["question"].tolist())
print("Embeddings:", vectors.shape)

# Step 2: 384 numbers -> 2 numbers, keeping neighbours close
# n_neighbors: how many neighbours each point looks at; min_dist: how tightly points may pack
reducer = umap.UMAP(n_neighbors=10, min_dist=0.15, metric="cosine", random_state=42)
points = reducer.fit_transform(vectors)
print("After UMAP:", points.shape)

# Step 3: one colour per category, the FAQ id next to each point
plt.figure(figsize=(12, 8))
for category in df["category"].unique():
    rows = df["category"] == category
    plt.scatter(points[rows, 0], points[rows, 1], label=category, s=80)
for i, faq_id in enumerate(df["id"]):
    plt.text(points[i, 0], points[i, 1], str(faq_id), fontsize=8)
plt.title("UMAP map of the shop FAQ (questions only)")
plt.legend()

# Step 4: save the picture
out = os.path.join(BASE_DIR, "umap_faq.png")
plt.savefig(out, dpi=100)
print("Saved", out)
