# EXERCISE - module 04 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: embeddings, ChromaDB (store, query, metadata filters),
# FAISS, similarity, chunking, RAG by hand, hybrid search (BM25 + meaning), UMAP.
# Data: ../library_case/library_faq.csv (16 questions, 6 categories) and library_rules.txt.
#
# Problem 1 - a FAQ search engine
#   Store the 16 questions in ChromaDB (answer and category as metadata).
#   For each question in ASK, print the best match and its answer.
#
# Problem 2 - narrow it down
#   "How long do I get?" is unclear. Search it with no filter, then with category = reservations.
#   What changes, and why?
#
# Problem 3 - keyword vs meaning
#   For the query "catalogue", compare BM25 (question + answer) with embedding search.
#   Which one finds "How do I renew a book?" Why?
#
# Problem 4 - chunk the rules
#   Cut library_rules.txt with RecursiveCharacterTextSplitter (about 200 characters).
#   Which chunk answers "Do kids pay late fines?" - does it contain the whole answer?
#
# Problem 5 - RAG by hand
#   Answer "My book is 10 days late. What do I owe?" with gpt-4o-mini, using ONLY the chunks you find.
#   Then ask without the chunks: what does the model invent? Make the answer show its source.
#
# Bonus - plot the 16 questions with UMAP, coloured by category. Which categories overlap?

import csv
from pathlib import Path
import chromadb

CASE = Path(__file__).parent.parent / "library_case"
with open(CASE / "library_faq.csv", encoding="utf-8") as f:
    FAQ = list(csv.DictReader(f))
RULES = (CASE / "library_rules.txt").read_text(encoding="utf-8")

ASK = ["My book is overdue, what will it cost me?",
       "Is the library open on Monday?",
       "Can my son borrow books for free?"]

client = chromadb.EphemeralClient()

# Problem 1 - TODO
# Problem 2 - TODO
# Problem 3 - TODO (rank_bm25 and sentence-transformers are installed)
# Problem 4 - TODO
# Problem 5 - TODO (needs OPENAI_API_KEY; see 04_9a_rag_by_hand.py)
