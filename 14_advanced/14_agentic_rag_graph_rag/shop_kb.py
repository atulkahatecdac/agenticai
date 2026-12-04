# Shared by every 14_* demo: the shop's help centre (one statement per line)
# in an in-memory vector store, and a search() function over it.

from pathlib import Path
import chromadb

STATEMENTS = (Path(__file__).parent / "help_centre.txt").read_text(encoding="utf-8").splitlines()

store = chromadb.Client().get_or_create_collection("help_centre")
store.add(ids=[str(i) for i in range(len(STATEMENTS))], documents=STATEMENTS)


def search(query, k=3):
    """Return the k help-centre statements closest to the query."""
    return store.query(query_texts=[query], n_results=k)["documents"][0]
