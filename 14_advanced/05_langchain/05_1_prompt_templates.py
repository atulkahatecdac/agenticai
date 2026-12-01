# Three kinds of prompt template:
#   1. blanks to fill in       {tone}, {topic}
#   2. a slot for chat history MessagesPlaceholder
#   3. some blanks filled early .partial()

from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import HumanMessage, AIMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# 1. Blanks to fill in
print("--- 1. Blanks to fill in ---")
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a {tone} assistant who explains things simply."),
    ("human", "Explain {topic} in one sentence."),
])

chain = prompt | llm | StrOutputParser()
print(chain.invoke({"tone": "joking", "topic": "ai agents"}))

# See exactly what was sent to the model
for message in prompt.format_messages(tone="joking", topic="ai agents"):
    print(f"  [{message.type}] {message.content}")

# 2. A slot for the chat history
print("\n--- 2. A slot for the chat history ---")
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful assistant. Keep answers short."),
    MessagesPlaceholder(variable_name="history"),
    ("human", "{question}"),
])

history = [
    HumanMessage(content="My name is Atul."),
    AIMessage(content="Nice to meet you, Atul!"),
]

chain = prompt | llm | StrOutputParser()
print(chain.invoke({"history": history, "question": "What is my name?"}))

# 3. Fill some blanks early
print("\n--- 3. Fill some blanks early ---")
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a {tone} assistant."),
    ("human", "{question}"),
])

formal_prompt = prompt.partial(tone="formal")   # tone is fixed from now on

chain = formal_prompt | llm | StrOutputParser()
print(chain.invoke({"question": "How should I greet a new client? One sentence."}))
