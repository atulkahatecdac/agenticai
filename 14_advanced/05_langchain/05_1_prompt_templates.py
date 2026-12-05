# Three kinds of prompt template:
#   1. blanks to fill in          {persona}, {question}
#   2. a slot for chat history    MessagesPlaceholder
#   3. some blanks filled early   .partial()

from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import HumanMessage, AIMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# Step 1: blanks to fill in
print("--- 1. Blanks to fill in ---")
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are {persona} at an online electronics shop. Answer in one sentence."),
    ("human", "{question}"),
])
chain = prompt | llm | StrOutputParser()
print(chain.invoke({"persona": "a friendly support agent", "question": "Do you deliver to Pune?"}))

# See exactly what was sent to the model
for message in prompt.format_messages(persona="a friendly support agent", question="Do you deliver to Pune?"):
    print(f"  [{message.type}] {message.content}")

# Step 2: a slot for the chat history
print("\n--- 2. A slot for the chat history ---")
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a support agent at an online electronics shop. Keep answers short."),
    MessagesPlaceholder(variable_name="history"),
    ("human", "{question}"),
])
history = [
    HumanMessage("Hi, I'm Asha. I bought a mouse, order 102."),
    AIMessage("Hello Asha! How can I help with order 102?"),
]
chain = prompt | llm | StrOutputParser()
print(chain.invoke({"history": history, "question": "What did I buy, and what is my order number?"}))

# Step 3: fill some blanks early
print("\n--- 3. Fill some blanks early ---")
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are {persona} at an online electronics shop. Answer in one sentence."),
    ("human", "{question}"),
])
warranty_expert = prompt.partial(persona="the warranty expert")   # persona is fixed from now on
chain = warranty_expert | llm | StrOutputParser()
print(chain.invoke({"question": "What does a warranty usually not cover?"}))
