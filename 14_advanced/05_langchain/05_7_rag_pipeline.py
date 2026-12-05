# RAG from start to finish, on our shop's policy PDF:
#   load -> split into chunks -> embed and store -> retrieve the right chunks -> generate an answer

import os
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

# Step 1: load the PDF
pdf_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "shop_policies.pdf")
pages = PyPDFLoader(pdf_path).load()
print("Pages:", len(pages))

# Step 2: split the pages into chunks
splitter = RecursiveCharacterTextSplitter(chunk_size=300, chunk_overlap=30)
chunks = splitter.split_documents(pages)
print("Chunks:", len(chunks))

# Step 3: embed the chunks and store them in a vector database
vector_db = FAISS.from_documents(chunks, HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2"))
retriever = vector_db.as_retriever(search_kwargs={"k": 3})

# Step 4: retrieve the chunks that match the question
question = "I paid cash on delivery for my mouse. If I return it, how and when do I get my money?"
found = retriever.invoke(question)
print("\nQuestion:", question)
for doc in found:
    print(f"  page {doc.metadata['page_label']}: {doc.page_content[:70]}...")

# Step 5: generate an answer using only those chunks
prompt = ChatPromptTemplate.from_template(
    "Answer using only this text. If the answer is not there, say you don't know.\n\n"
    "Text:\n{context}\n\nQuestion: {question}")
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
chain = prompt | llm | StrOutputParser()

context = "\n\n".join(doc.page_content for doc in found)
print("\nAnswer:", chain.invoke({"context": context, "question": question}))
