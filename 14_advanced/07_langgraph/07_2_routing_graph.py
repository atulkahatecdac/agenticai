# A graph that chooses its own path: one classifier node, three specialist nodes.
# The classifier reads the customer's message and names a topic.
# A conditional edge sends the message to the specialist for that topic.
# LangGraph Studio opens this graph too (see langgraph.json).

from pathlib import Path
from typing import Literal, TypedDict
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# The shop's rules, one short text per specialist
POLICY = {
    "refund": "Mice can be returned within 7 days of delivery. Refunds take 5 to 7 working days after inspection.",
    "warranty": "Mice have a 6-month warranty from delivery. Physical damage is not covered.",
    "delivery": "Standard delivery takes 3 to 5 working days. Track orders on the My Orders page.",
}


# Step 1: the state
class SupportState(TypedDict):
    message: str
    topic: str
    reply: str


# Step 2: the classifier node - the answer must be one of four words
class Topic(BaseModel):
    topic: Literal["refund", "warranty", "delivery", "other"]

def classify(state):
    answer = llm.with_structured_output(Topic, method="function_calling").invoke(
        f"Which topic is this customer message about?\n{state['message']}")
    print("classify ->", answer.topic)
    return {"topic": answer.topic}


# Step 3: one specialist node per topic, each with its own rule
def make_specialist(topic):
    def specialist(state):
        reply = llm.invoke(f"You handle {topic} questions for an online shop. Rule: {POLICY[topic]}\n"
                           f"Reply to the customer in 2 sentences:\n{state['message']}")
        return {"reply": reply.content}
    return specialist

def other(state):
    return {"reply": "Thanks for writing in. A colleague will reply within one working day."}


# Step 4: build the graph - the metadata is a label that LangGraph Studio shows
graph = StateGraph(SupportState)
graph.add_node("classify", classify, metadata={"description": "Pick the topic of the message"})
graph.add_node("refund", make_specialist("refund"), metadata={"description": "Refund specialist"})
graph.add_node("warranty", make_specialist("warranty"), metadata={"description": "Warranty specialist"})
graph.add_node("delivery", make_specialist("delivery"), metadata={"description": "Delivery specialist"})
graph.add_node("other", other, metadata={"description": "Fixed reply, no LLM"})

graph.add_edge(START, "classify")
graph.add_conditional_edges("classify", lambda state: state["topic"],
                            {"refund": "refund", "warranty": "warranty",
                             "delivery": "delivery", "other": "other"})
for node in ["refund", "warranty", "delivery", "other"]:
    graph.add_edge(node, END)          # every path ends here
app = graph.compile()


# Step 5: run it (only when run directly - LangGraph Studio imports `app` without running this)
if __name__ == "__main__":
    message = "Hi, I'm Asha Rao. The mouse I got on 20 Nov stopped clicking. Can you fix it?"
    result = app.invoke({"message": message, "topic": "", "reply": ""})
    print("Reply:", result["reply"])

    # Save a picture of the graph
    app.get_graph().draw_mermaid_png(output_file_path=str(Path(__file__).parent / "routing_graph.png"))
    print("Saved routing_graph.png")
