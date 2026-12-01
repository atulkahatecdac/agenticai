# The model forgets everything between calls, so we send it some of the past chat.
# Three ways to choose what to send:
#   1. everything        2. a short summary        3. only the relevant turns

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# A support chat about a laptop: six turns
chat = [
    "Customer: I bought a laptop from your store last week.",
    "Customer: What is your return policy?",
    "Customer: The laptop battery is not working properly.",
    "Customer: What are the delivery charges?",
    "Customer: I want to replace the laptop instead of repairing it.",
    "Customer: How do I contact customer support?",
]

# 1. Everything: send all six turns, every time
print("--- 1. Everything ---")
print("\n".join(chat))

# 2. A summary: one short paragraph instead of the whole chat
print("\n--- 2. A summary ---")
summary = llm.invoke("Summarise this chat in one sentence:\n" + "\n".join(chat))
print(summary.content)

# 3. Only the relevant turns: search the past chat by meaning
print("\n--- 3. Only the relevant turns ---")
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
memory = FAISS.from_texts(chat, embeddings)

question = "My laptop battery drains really fast, what should I do?"
print("New question:", question)
for doc in memory.similarity_search(question, k=2):
    print("  recalled:", doc.page_content)
