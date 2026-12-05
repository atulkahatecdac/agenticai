# Three ways to cut a document into chunks before embedding it.
#   fixed      - every 200 characters, even in the middle of a word
#   sentence   - whole sentences, packed together up to about 200 characters
#   recursive  - paragraphs first, then sentences, then words, until each piece fits
# Then the same question is asked against each set of chunks.

import os
import re
from langchain_text_splitters import CharacterTextSplitter, RecursiveCharacterTextSplitter
from sentence_transformers import SentenceTransformer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(BASE_DIR, "shop_policies.txt"), encoding="utf-8") as f:
    text = f.read()


# Step 1: fixed size - cut every 200 characters, no matter what
fixed = CharacterTextSplitter(separator="", chunk_size=200, chunk_overlap=0).split_text(text)


# Step 2: sentences - split after ". ", then pack whole sentences up to 200 characters
sentences = re.split(r"(?<=\.)\s+", text)
sentence_chunks, current = [], ""
for sentence in sentences:
    if current and len(current) + len(sentence) > 200:
        sentence_chunks.append(current)
        current = ""
    current = (current + " " + sentence).strip()
sentence_chunks.append(current)


# Step 3: recursive - try "\n\n", then "\n", then ". ", then " " (with 30 characters of overlap)
recursive = RecursiveCharacterTextSplitter(chunk_size=200, chunk_overlap=30,
                                           separators=["\n\n", "\n", ". ", " "],
                                           keep_separator="end").split_text(text)


# Step 4: what do the chunks look like?
for name, chunks in [("fixed", fixed), ("sentence", sentence_chunks), ("recursive", recursive)]:
    print(f"\n--- {name}: {len(chunks)} chunks. Chunk 2 is:")
    print(repr(chunks[1]))


# Step 5: the same question against each set of chunks - which chunk comes back?
model = SentenceTransformer("all-MiniLM-L6-v2")
question = "How long is the warranty on a mouse?"
print(f'\nQuestion: "{question}"')
for name, chunks in [("fixed", fixed), ("sentence", sentence_chunks), ("recursive", recursive)]:
    scores = model.encode(chunks, normalize_embeddings=True) @ model.encode(question, normalize_embeddings=True)
    print(f"  {name:<10} -> {chunks[scores.argmax()]!r}")
