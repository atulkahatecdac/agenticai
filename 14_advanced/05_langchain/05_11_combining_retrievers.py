# One question, three sources, one combined list of results.
#   "Explain the refund process for a returned product."
#   - the policy PDF has the customer rules
#   - the internal wiki (a Notion export) has the steps
#   - a small database has the refund approval limits
# EnsembleRetriever asks all three and merges their results with Reciprocal Rank Fusion.

import os
import sqlite3
from langchain_core.documents import Document
from langchain_core.retrievers import BaseRetriever
from langchain_community.document_loaders import PyPDFLoader, NotionDirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain.retrievers import EnsembleRetriever

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

# Step 1: the policy PDF
pages = PyPDFLoader(os.path.join(BASE_DIR, "shop_policies.pdf")).load()
chunks = RecursiveCharacterTextSplitter(chunk_size=300, chunk_overlap=30).split_documents(pages)
policy_retriever = FAISS.from_documents(chunks, embeddings).as_retriever(search_kwargs={"k": 2})

# Step 2: the internal wiki (a Notion export)
wiki_docs = NotionDirectoryLoader(os.path.join(BASE_DIR, "shop_wiki")).load()
wiki_retriever = FAISS.from_documents(wiki_docs, embeddings).as_retriever(search_kwargs={"k": 1})

# Step 3: the limits database - made fresh on every run
DB_PATH = os.path.join(BASE_DIR, "refund_limits.db")
db = sqlite3.connect(DB_PATH)
db.execute("DROP TABLE IF EXISTS limits")
db.execute("CREATE TABLE limits (rule TEXT)")
db.executemany("INSERT INTO limits VALUES (?)", [
    ("Refunds up to Rs 5,000: the support desk approves on its own.",),
    ("Refunds from Rs 5,001 to Rs 50,000: the support lead must approve.",),
    ("Refunds above Rs 50,000: the store manager must approve.",),
])
db.commit()
db.close()


# A retriever doesn't have to use vectors. This one just reads the table.
class LimitsRetriever(BaseRetriever):
    def _get_relevant_documents(self, query, *, run_manager):
        db = sqlite3.connect(DB_PATH)
        rows = db.execute("SELECT rule FROM limits").fetchall()
        db.close()
        return [Document(page_content=row[0], metadata={"source": "limits database"}) for row in rows]


# Step 4: combine all three - equal weights
combined = EnsembleRetriever(
    retrievers=[policy_retriever, wiki_retriever, LimitsRetriever()],
    weights=[1/3, 1/3, 1/3],
)

question = "Explain the refund process for a returned product."
print("Question:", question)
for doc in combined.invoke(question):
    source = os.path.basename(str(doc.metadata["source"]))
    print(f"  [{source}]", " ".join(doc.page_content.split())[:70])
