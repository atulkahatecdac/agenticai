# Two retrievers on the same textbook and the same casual question:
#   1. the normal one  - searches with the question as typed
#   2. multi-query     - the LLM rewrites the question 3 ways and searches with each
# The question uses everyday words; the book uses "p-value" and "significance".

import os
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_openai import ChatOpenAI
from langchain.retrievers import MultiQueryRetriever

load_dotenv(override=True)

# Store the textbook (same steps as 05_7)
pdf_path = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                        "..", "..", "9_general", "rag", "Principles-of-Data-Science.pdf")
pages = PyPDFLoader(pdf_path).load()
chunks = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150).split_documents(pages)
vector_db = FAISS.from_documents(chunks, HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2"))

question = "how do you know if your test result matters or is just luck?"
print("Question:", question)

# 1. The normal retriever
print("\n--- 1. Normal search ---")
retriever = vector_db.as_retriever(search_kwargs={"k": 4})
normal = retriever.invoke(question)
for doc in normal:
    print(f"  page {doc.metadata['page_label']}:", " ".join(doc.page_content.split())[:70])

# 2. Multi-query: the LLM writes 3 versions of the question, we search with each
#    (the pages can change a little from run to run - the LLM writes new versions each time)
print("\n--- 2. Multi-query search ---")
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
multi = MultiQueryRetriever.from_llm(retriever=retriever, llm=llm)
found = multi.invoke(question)
for doc in found:
    new = "" if doc in normal else "  <- new"
    print(f"  page {doc.metadata['page_label']}:", " ".join(doc.page_content.split())[:70], new)
