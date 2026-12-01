# A loader reads a file and returns Documents: the text plus a few details (metadata).
# One loader per kind of file. Three examples: a PDF, a CSV and a folder of notes.

import os
from langchain_community.document_loaders import PyPDFLoader, CSVLoader, NotionDirectoryLoader

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# 1. A PDF: one Document per page
print("--- 1. PDF ---")
pdf_path = os.path.join(BASE_DIR, "..", "..", "9_general", "rag", "Principles-of-Data-Science.pdf")
docs = PyPDFLoader(pdf_path).load()
print("Documents:", len(docs))
print("Details of page 1:", docs[0].metadata["title"], "- page", docs[0].metadata["page_label"])

# 2. A CSV file: one Document per row
print("\n--- 2. CSV ---")
docs = CSVLoader(os.path.join(BASE_DIR, "documents.csv")).load()
print("Documents:", len(docs))
print("First row:", docs[0].page_content[:150])

# 3. A folder of notes exported from Notion: one Document per page
print("\n--- 3. Notion export ---")
docs = NotionDirectoryLoader(os.path.join(BASE_DIR, "sample_notion_export")).load()
print("Documents:", len(docs))
for doc in docs:
    print("  -", os.path.basename(doc.metadata["source"]))
