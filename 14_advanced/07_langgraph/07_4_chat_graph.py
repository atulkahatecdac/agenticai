# A chat graph: the state is the conversation itself - a list of messages.
# MessagesState is a ready-made state with one field, "messages".
# Each turn adds to the list, so a follow-up question ("And ...?") works.
# (Old LangGraph had a separate MessageGraph class for this; MessagesState replaced it.)

from pathlib import Path
from dotenv import load_dotenv
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, MessagesState, START, END

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# The shop's product FAQ (also used in modules 10 to 16)
FAQ = (Path(__file__).parent.parent / "10_mcp" / "data" / "product_faq.txt").read_text(encoding="utf-8")
RULES = SystemMessage("You are the shop's support assistant. Answer in one or two sentences, "
                      "only from this FAQ. For anything else, say you can only help with our products.\n" + FAQ)


# Step 1: one node - it sees the WHOLE conversation so far
def answer(state):
    reply = llm.invoke([RULES] + state["messages"])
    return {"messages": [reply]}        # added to the list, not replacing it


# Step 2: build the graph
graph = StateGraph(MessagesState)
graph.add_node("answer", answer)
graph.add_edge(START, "answer")
graph.add_edge("answer", END)
app = graph.compile()


# Step 3: a three-turn chat - the state carries over from turn to turn
conversation = {"messages": []}
for question in ["What is the warranty on a mouse?",
                 "And how many days do I have to return it?",
                 "What's the weather like in Pune today?"]:
    print("\nUser:", question)
    conversation["messages"].append(HumanMessage(question))
    conversation = app.invoke(conversation)
    print("Bot: ", conversation["messages"][-1].content)

print("\nMessages in the state now:", len(conversation["messages"]))
