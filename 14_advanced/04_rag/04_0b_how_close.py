# 04_0b - How close are two meanings?
# Cosine similarity compares two embeddings: 1.0 means the same direction (same meaning),
# values near 0 mean unrelated. We compute it by hand with numpy.

import numpy as np
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

# Step 1: One customer question and three stored FAQ questions
question = "Where is my parcel?"
faq_questions = [
    "When will my order arrive?",
    "How do I return a product?",
    "What payment methods do you accept?",
]

# Step 2: Embed all four sentences
question_vector = model.encode(question)
faq_vectors = model.encode(faq_questions)

# Step 3: Cosine similarity = dot product / (length * length)
print(f'Customer: "{question}"\n')
for text, vector in zip(faq_questions, faq_vectors):
    cosine = np.dot(question_vector, vector) / (np.linalg.norm(question_vector) * np.linalg.norm(vector))
    print(f"  {cosine:.2f}  {text}")

print("\nThe best match shares only the word \"my\" - the closest meaning wins.")
