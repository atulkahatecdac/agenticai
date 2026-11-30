# Shared by every 14_* demo: 50 insurance policy statements in an in-memory vector store.

import json
import os

import chromadb

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(BASE_DIR, "policy_documents.json"), encoding="utf-8") as f:
    DOCUMENTS = json.load(f)

_kb = chromadb.Client().get_or_create_collection("policy_docs")
_kb.add(ids=[str(i) for i in range(len(DOCUMENTS))], documents=DOCUMENTS)


def search(query, k=3):
    """Return the k policy statements closest to the query."""
    return _kb.query(query_texts=[query], n_results=k)["documents"][0]
