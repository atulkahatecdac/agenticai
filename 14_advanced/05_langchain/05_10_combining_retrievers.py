# One question, three sources, one combined answer list.
#   "Explain the employee reimbursement process."
#   - the policy PDF has the rules
#   - the wiki page has the steps
#   - a small database has today's money limits
# EnsembleRetriever asks all three and merges their results.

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

# 1. The policy PDF
pdf_path = os.path.join(BASE_DIR, "..", "..", "6_mcp", "mcp_agentic_rag", "data", "Expense Policy.pdf")
pages = PyPDFLoader(pdf_path).load()
chunks = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50).split_documents(pages)
policy_retriever = FAISS.from_documents(chunks, embeddings).as_retriever(search_kwargs={"k": 2})

# 2. The wiki page (a Notion export)
wiki_docs = NotionDirectoryLoader(os.path.join(BASE_DIR, "reimbursement_wiki")).load()
wiki_retriever = FAISS.from_documents(wiki_docs, embeddings).as_retriever(search_kwargs={"k": 2})

# 3. The limits database - created the first time you run this
DB_PATH = os.path.join(BASE_DIR, "reimbursement_limits.db")
db = sqlite3.connect(DB_PATH)
db.execute("CREATE TABLE IF NOT EXISTS limits (category TEXT, details TEXT)")
if db.execute("SELECT COUNT(*) FROM limits").fetchone()[0] == 0:
    db.executemany("INSERT INTO limits VALUES (?, ?)", [
        ("Meals", "Meals: $60/day domestic, $80/day international"),
        ("Hotel", "Hotel: $200/night, $350/night in major cities"),
        ("Mileage", "Mileage: $0.67 per mile in your own car"),
        ("Airfare", "Airfare: economy under 6 hours; business over 6 hours with VP approval"),
    ])
    db.commit()
db.close()


# A retriever doesn't have to use vectors. This one just reads the table.
class LimitsRetriever(BaseRetriever):
    def _get_relevant_documents(self, query, *, run_manager):
        db = sqlite3.connect(DB_PATH)
        rows = db.execute("SELECT details FROM limits").fetchall()
        db.close()
        return [Document(page_content=row[0], metadata={"source": "limits database"}) for row in rows]

limits_retriever = LimitsRetriever()

# 4. Combine all three
combined = EnsembleRetriever(
    retrievers=[policy_retriever, wiki_retriever, limits_retriever],
    weights=[1/3, 1/3, 1/3],
)

question = "Explain the employee reimbursement process."
print("Question:", question)
for doc in combined.invoke(question):
    source = os.path.basename(str(doc.metadata["source"]))
    print(f"  [{source}]", " ".join(doc.page_content.split())[:80])
