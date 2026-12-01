# A chatbot whose memory survives a restart.
# Every turn is saved in a SQLite file. Run it, chat, type quit -
# then run it again with the same name: it remembers.

import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.runnables.history import RunnableWithMessageHistory
from langchain_community.chat_message_histories import SQLChatMessageHistory

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini")

# The chat history is kept in this file, next to the script
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "chat_history.db")

# A prompt with a slot for the past messages
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a friendly assistant. Keep answers short."),
    MessagesPlaceholder(variable_name="history"),
    ("human", "{input}"),
])

# Load (and save) one person's messages from the SQLite file
def get_history(session_id):
    return SQLChatMessageHistory(session_id=session_id, connection=f"sqlite:///{DB_PATH}")

# Wrap the chain so it loads the history before each turn and saves it after
chatbot = RunnableWithMessageHistory(
    prompt | llm,
    get_history,
    input_messages_key="input",
    history_messages_key="history",
)

# Chat
name = input("Your name: ").strip() or "guest"
print(f"Saved messages for {name}: {len(get_history(name).messages)}. Type quit to stop.")

while True:
    text = input("You: ").strip()
    if text.lower() == "quit":
        break
    reply = chatbot.invoke({"input": text}, config={"configurable": {"session_id": name}})
    print("Bot:", reply.content)
