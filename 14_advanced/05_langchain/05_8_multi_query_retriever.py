# Single-query vs multi-query retrieval, on the shop policy PDF from 05_7.
#   1. single query - search once, with the question as typed
#   2. multi-query  - the LLM rewrites the question 3 ways, we search with each,
#                     and keep every chunk found (no duplicates)
# The customer's everyday words ("spilled coffee") are not the policy's words ("liquid damage").

import os
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_openai import ChatOpenAI
from langchain.retrievers import MultiQueryRetriever

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# Step 1: store the PDF (same steps as 05_7), and search for 2 chunks each time
pdf_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "shop_policies.pdf")
chunks = RecursiveCharacterTextSplitter(chunk_size=300, chunk_overlap=30).split_documents(
    PyPDFLoader(pdf_path).load())
vector_db = FAISS.from_documents(chunks, HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2"))
retriever = vector_db.as_retriever(search_kwargs={"k": 2})

question = "I spilled coffee on my laptop, will you fix it for free?"
print("Question:", question)


def answer(docs):
    context = "\n\n".join(doc.page_content for doc in docs)
    return llm.invoke(f"Answer in one sentence, using only this text:\n{context}\n\nQuestion: {question}").content


# Step 2: single query
print("\n--- 1. Single query ---")
single = retriever.invoke(question)
for doc in single:
    print("  *", doc.page_content[:70].replace("\n", " "))
print("Answer:", answer(single))

# Step 3: multi-query - the LLM writes 3 versions of the question, we search with each
print("\n--- 2. Multi-query ---")
multi = MultiQueryRetriever.from_llm(retriever=retriever, llm=llm)
print("The LLM's versions:")
for version in multi.llm_chain.invoke({"question": question}):
    print("  ?", version)
found = multi.invoke(question)
for doc in found:
    new = "" if doc in single else "   <- new"
    print("  *", doc.page_content[:70].replace("\n", " "), new)
print("Answer:", answer(found))
