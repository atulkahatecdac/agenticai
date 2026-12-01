# A chat graph: the state is the conversation itself - a list of messages.
# Each turn adds to the list, so follow-up questions work.
#   find the closest bank FAQ -> answer using it and the whole conversation

import os
import csv
from typing import Annotated, TypedDict
from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


# 1. The state: a list of messages. add_messages means "append, don't replace".
class ChatState(TypedDict):
    messages: Annotated[list, add_messages]


# 2. Store the bank's FAQ questions in a vector database (the answers ride along)
csv_path = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                        "..", "..", "3_langgraph", "Dataset_Banking_chatbot.csv")
with open(csv_path, encoding="utf-8") as f:
    faq = [Document(page_content=row["Query"], metadata={"answer": row["Response"]}) for row in csv.DictReader(f)]
faq_db = Chroma.from_documents(faq, HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2"))


# 3. Node 1: find the FAQ that best matches the latest question
def find_faq(state):
    question = state["messages"][-1].content
    doc, score = faq_db.similarity_search_with_relevance_scores(question, k=1)[0]
    if score < 0.3:
        print(f"  (no good FAQ match, best score {score:.2f})")
        return {"messages": [SystemMessage("No FAQ matches. Only answer banking questions.")]}
    print(f"  (FAQ match: {doc.page_content!r}, score {score:.2f})")
    return {"messages": [SystemMessage("FAQ answer: " + doc.metadata["answer"])]}


# 4. Node 2: answer briefly, seeing the WHOLE conversation so far
def answer(state):
    return {"messages": [llm.invoke([SystemMessage("Answer in one or two sentences.")] + state["messages"])]}


# 5. Build the graph
graph = StateGraph(ChatState)
graph.add_node("find_faq", find_faq)
graph.add_node("answer", answer)
graph.add_edge(START, "find_faq")
graph.add_edge("find_faq", "answer")
graph.add_edge("answer", END)
app = graph.compile()

# 6. A three-turn chat - the state carries over from turn to turn
conversation = {"messages": []}
for question in ["How do I report a lost debit card?",
                 "And how long until I get a new one?",
                 "What's the weather like today?"]:
    print("\nUser:", question)
    conversation["messages"].append(HumanMessage(question))
    conversation = app.invoke(conversation)
    print("Bot: ", conversation["messages"][-1].content)
print("\nMessages in the state now:", len(conversation["messages"]))
