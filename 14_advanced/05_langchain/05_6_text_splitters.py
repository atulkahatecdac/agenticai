# Two LangChain splitters on our shop policy:
#   1. RecursiveCharacterTextSplitter - by size: paragraphs, then sentences, then words
#   2. SemanticChunker                - by meaning: cuts where the topic changes
# The policy has five topics (delivery, returns, refunds, warranty, payments).

import os
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_experimental.text_splitter import SemanticChunker
from langchain_huggingface import HuggingFaceEmbeddings

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(BASE_DIR, "..", "04_rag", "shop_policies.txt"), encoding="utf-8") as f:
    text = f.read().replace("\n", " ")      # one long line: no headings or blank lines to help

# Step 1: by size - about 300 characters per chunk, 30 characters of overlap
print("--- 1. By size ---")
splitter = RecursiveCharacterTextSplitter(chunk_size=300, chunk_overlap=30)
for chunk in splitter.split_text(text):
    print(f"  * ({len(chunk)}) {chunk[:70]}...")

# Step 2: by meaning - embed every sentence, cut where neighbours differ the most
print("\n--- 2. By meaning ---")
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
splitter = SemanticChunker(embeddings, breakpoint_threshold_type="percentile",
                           breakpoint_threshold_amount=80)
for chunk in splitter.split_text(text):
    print(f"  * ({len(chunk)}) {chunk[:70]}...")
