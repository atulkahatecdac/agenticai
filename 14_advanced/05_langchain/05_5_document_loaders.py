# A loader reads a source and returns Documents: the text plus a few details (metadata).
# One loader per kind of source - five examples, all about our shop:
#   PDF, web page, CSV, Notion export, and a custom loader we write ourselves.

import os
from langchain_core.document_loaders import BaseLoader
from langchain_core.documents import Document
from langchain_community.document_loaders import (
    PyPDFLoader, WebBaseLoader, CSVLoader, NotionDirectoryLoader)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Step 1: a PDF - one Document per page
print("--- 1. PDF ---")
docs = PyPDFLoader(os.path.join(BASE_DIR, "shop_policies.pdf")).load()
print("Documents:", len(docs))
print("Page 1 starts:", docs[0].page_content[:60])
print("Details:", docs[0].metadata["title"], "- page", docs[0].metadata["page_label"])

# Step 2: a web page - one Document for the page
print("\n--- 2. Web page ---")
docs = WebBaseLoader("https://en.wikipedia.org/wiki/Computer_mouse").load()
print("Documents:", len(docs), "- title:", docs[0].metadata["title"])
print("Characters:", len(docs[0].page_content))

# Step 3: a CSV file - one Document per row (the FAQ from module 04)
print("\n--- 3. CSV ---")
docs = CSVLoader(os.path.join(BASE_DIR, "..", "04_rag", "faq.csv")).load()
print("Documents:", len(docs))
print("First row:", docs[0].page_content.replace("\n", " | "))

# Step 4: a folder of pages exported from Notion - one Document per page
print("\n--- 4. Notion export ---")
docs = NotionDirectoryLoader(os.path.join(BASE_DIR, "shop_wiki")).load()
print("Documents:", len(docs))
for doc in docs:
    print("  -", os.path.basename(doc.metadata["source"]))


# Step 5: our own loader - the product FAQ from module 10, one Document per product
print("\n--- 5. Custom loader ---")
class ProductFAQLoader(BaseLoader):
    def __init__(self, path):
        self.path = path

    def lazy_load(self):
        text = open(self.path, encoding="utf-8").read()
        for block in text.strip().split("\n\n"):           # products are separated by a blank line
            first_line = block.splitlines()[0]
            yield Document(page_content=block, metadata={"source": self.path, "heading": first_line})

docs = ProductFAQLoader(os.path.join(BASE_DIR, "..", "10_mcp", "data", "product_faq.txt")).load()
print("Documents:", len(docs))
for doc in docs:
    print("  -", doc.metadata["heading"])
