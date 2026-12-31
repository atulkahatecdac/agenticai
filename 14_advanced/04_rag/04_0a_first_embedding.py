# 04_0a - Your first embedding.
# An embedding model turns a sentence into a long list of numbers that stands for its meaning.
# all-MiniLM-L6-v2 is a free model from Hugging Face: it runs on your laptop, needs no API key,
# and downloads once (~90 MB) the first time you use it.

from sentence_transformers import SentenceTransformer

# Step 1: Load the embedding model
model = SentenceTransformer("all-MiniLM-L6-v2")

# Step 2: Three questions a shop customer might ask
sentences = [
    "When will my order arrive?",
    "Where is my parcel?",
    "What payment methods do you accept?",
]

# Step 3: One list of numbers per sentence
vectors = model.encode(sentences)

# Step 4: Look at the numbers
for sentence, numbers in zip(sentences, vectors):
    first_five = ", ".join(f"{n:.3f}" for n in numbers[:5])
    print(f"{sentence:<38} -> {len(numbers)} numbers: [{first_five}, ...]")
