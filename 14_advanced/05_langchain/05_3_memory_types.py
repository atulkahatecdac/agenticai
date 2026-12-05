# The model forgets everything between calls, so we send it some of the past chat.
# Three kinds of memory - three ways to choose what to send:
#   1. buffer        - every message so far
#   2. summary       - one short summary instead of the whole chat
#   3. vector store  - only the past messages that match the new question
# (Old LangChain had classes for these: ConversationBufferMemory, ConversationSummaryMemory,
#  VectorStoreRetrieverMemory. Today you build them from the pieces below.)

from dotenv import load_dotenv
from langchain_core.chat_history import InMemoryChatMessageHistory
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# A support chat so far: six messages
history = InMemoryChatMessageHistory()
history.add_user_message("Hi, I'm Asha Rao. I bought a wireless mouse, order 102.")
history.add_ai_message("Hello Asha! How can I help with order 102?")
history.add_user_message("Do you also sell laptop bags?")
history.add_ai_message("Not yet, sorry - only laptops, mobiles, keyboards and mice.")
history.add_user_message("OK. The mouse stopped clicking after a week.")
history.add_ai_message("Sorry to hear that. It is within the 6-month warranty.")

question = "Which order was the faulty product in?"

# Step 1: buffer - send every message
print("--- 1. Buffer: every message ---")
print(f"Sending {len(history.messages)} messages")
reply = llm.invoke(history.messages + [("human", question)])
print("Bot:", reply.content)

# Step 2: summary - send one sentence instead
print("\n--- 2. Summary ---")
chat_text = "\n".join(f"{m.type}: {m.content}" for m in history.messages)
summary = llm.invoke("Summarise this support chat in one sentence:\n" + chat_text).content
print("Sending:", summary)
reply = llm.invoke([("system", "Chat so far: " + summary), ("human", question)])
print("Bot:", reply.content)

# Step 3: vector store - send only the 2 messages closest in meaning to the question
print("\n--- 3. Vector store: only the relevant messages ---")
store = InMemoryVectorStore(HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2"))
store.add_texts([m.content for m in history.messages])
recalled = [doc.page_content for doc in store.similarity_search(question, k=2)]
for text in recalled:
    print("  recalled:", text)
reply = llm.invoke([("system", "Earlier in the chat: " + " ".join(recalled)), ("human", question)])
print("Bot:", reply.content)
