# An LCEL chain with memory that survives a restart.
# Every message is saved in a SQLite file (chat_history.db, next to this script).
# Run it once: Asha introduces herself. Run it again: the bot still knows her.

import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.runnables.history import RunnableWithMessageHistory
from langchain_community.chat_message_histories import SQLChatMessageHistory

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "chat_history.db")

# Step 1: a prompt with a slot for the past messages
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a support agent at an online electronics shop. Keep answers short."),
    MessagesPlaceholder(variable_name="history"),
    ("human", "{input}"),
])

# Step 2: load (and save) one customer's messages from the SQLite file
def get_history(session_id):
    return SQLChatMessageHistory(session_id=session_id, connection=f"sqlite:///{DB_PATH}")

# Step 3: wrap the chain - it loads the history before each turn and saves it after
chatbot = RunnableWithMessageHistory(prompt | llm, get_history,
                                     input_messages_key="input", history_messages_key="history")
config = {"configurable": {"session_id": "asha"}}

# Step 4: first run - she introduces herself; later runs - she asks what the bot remembers
saved = len(get_history("asha").messages)
print("Messages saved from earlier runs:", saved)
if saved == 0:
    turns = ["Hi, I'm Asha Rao. My mouse from order 102 stopped clicking.",
             "Can I get it replaced?"]
else:
    turns = ["I'm back. Remind me: which order was my problem about, and what was wrong?"]

for text in turns:
    print("\nAsha:", text)
    print("Bot: ", chatbot.invoke({"input": text}, config=config).content)

print("\nMessages saved now:", len(get_history("asha").messages), "- run me again!")
