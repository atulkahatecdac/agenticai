# ContextualCompressionRetriever: find chunks as usual, then keep only the part
# of each chunk that answers the question. Fewer tokens go to the LLM, and less noise.
#   base retriever -> 3 whole chunks
#   compressor     -> an LLM cuts each chunk down to the relevant sentences (or drops it)

import os
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_openai import ChatOpenAI
from langchain.retrievers import ContextualCompressionRetriever
from langchain.retrievers.document_compressors import LLMChainExtractor

load_dotenv(override=True)

# Step 1: store the PDF (same steps as 05_7)
pdf_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "shop_policies.pdf")
chunks = RecursiveCharacterTextSplitter(chunk_size=300, chunk_overlap=30).split_documents(
    PyPDFLoader(pdf_path).load())
vector_db = FAISS.from_documents(chunks, HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2"))
retriever = vector_db.as_retriever(search_kwargs={"k": 3})

question = "How long is the warranty on a mouse?"
print("Question:", question)

# Step 2: the normal retriever - whole chunks
print("\n--- 1. Whole chunks ---")
whole = retriever.invoke(question)
for doc in whole:
    print(f"  ({len(doc.page_content)} chars) {' '.join(doc.page_content.split())[:60]}...")

# Step 3: the same retriever, plus an LLM that keeps only the relevant part
print("\n--- 2. Compressed ---")
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
compressed = ContextualCompressionRetriever(base_compressor=LLMChainExtractor.from_llm(llm),
                                            base_retriever=retriever)
kept = compressed.invoke(question)
for doc in kept:
    print(f"  ({len(doc.page_content)} chars) {doc.page_content}")

print(f"\nCharacters sent to the LLM: {sum(len(d.page_content) for d in whole)} -> "
      f"{sum(len(d.page_content) for d in kept)}")
