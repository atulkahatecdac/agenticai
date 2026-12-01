# RAG from start to finish, on a data-science textbook:
#   load the PDF -> cut it into chunks -> store them -> find the right chunks -> answer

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

# 1. Load the PDF
pdf_path = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                        "..", "..", "9_general", "rag", "Principles-of-Data-Science.pdf")
pages = PyPDFLoader(pdf_path).load()
print("Pages:", len(pages))

# 2. Cut the pages into chunks
splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
chunks = splitter.split_documents(pages)
print("Chunks:", len(chunks))

# 3. Store the chunks in a vector database
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
vector_db = FAISS.from_documents(chunks, embeddings)
retriever = vector_db.as_retriever(search_kwargs={"k": 4})

# 4. Find the chunks that match the question
question = "What is a p-value and how is it used in hypothesis testing?"
found = retriever.invoke(question)
print("\nQuestion:", question)
for doc in found:
    print(f"  found on page {doc.metadata['page_label']}")

# 5. Answer using only those chunks
prompt = ChatPromptTemplate.from_template(
    "Answer using only this text. If the answer is not there, say you don't know.\n\n"
    "Text:\n{context}\n\nQuestion: {question}"
)
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
chain = prompt | llm | StrOutputParser()

context = "\n\n".join(doc.page_content for doc in found)
answer = chain.invoke({"context": context, "question": question})
print("\nAnswer:", answer)
