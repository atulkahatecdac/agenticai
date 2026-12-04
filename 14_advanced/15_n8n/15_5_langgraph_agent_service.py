# 15_5 - A LangGraph shop agent behind a REST API, so n8n can call it - and it can call n8n.
#   n8n  --POST /agent/run-->  this agent  (answers questions from the shop's FAQ)
#   a faulty product?  the agent calls n8n back  --POST /webhook/save-ticket-->  n8n saves a ticket
# Run it, leave it running:  python 15_5_langgraph_agent_service.py   (docs: http://localhost:8015/docs)

from pathlib import Path
from typing import TypedDict
import httpx
import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END

load_dotenv(override=True)

FAQ = (Path(__file__).parent.parent / "10_mcp" / "data" / "product_faq.txt").read_text(encoding="utf-8")
SAVE_TICKET_URL = "http://localhost:5678/webhook/save-ticket"   # the second webhook in 15_5's n8n workflow
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


# Step 1 - The graph's state
class State(TypedDict, total=False):
    question: str
    name: str
    email: str
    route: str
    ticket_id: str
    answer: str


class Route(BaseModel):
    route: str   # "ticket" if a product is faulty, otherwise "answer"


# Step 2 - Node: a question, or a faulty product?
def triage(state):
    route = llm.with_structured_output(Route).invoke(
        f"A shop customer writes: {state['question']}\n"
        "route = 'ticket' if a product is faulty or broken, otherwise 'answer'.").route
    return {"route": route}


# Step 3 - Node: save a ticket by calling n8n back
def save_ticket(state):
    try:
        reply = httpx.post(SAVE_TICKET_URL, json={"name": state["name"], "email": state["email"],
                                                  "issue": state["question"]}, timeout=15)
        return {"ticket_id": reply.json()["ticket_id"]}
    except Exception as error:                    # n8n down: say so, do not crash
        print("[save_ticket] could not reach n8n:", error)
        return {"ticket_id": "not-created"}


# Step 4 - Node: write the reply
def write_answer(state):
    if state.get("ticket_id") == "not-created":
        task = "Say sorry: a ticket could not be created right now, please try again later."
    elif state.get("ticket_id"):
        task = f"Tell them ticket {state['ticket_id']} was created and our team will contact them."
    else:
        task = "Answer the question from the FAQ."
    reply = llm.invoke(f"FAQ:\n{FAQ}\n\nCustomer {state['name']} writes: {state['question']}\n"
                       f"{task} At most 3 sentences, signed 'The Shop Team'.")
    return {"answer": reply.content}


# Step 5 - Build the graph: triage -> (save_ticket) -> write_answer
graph = StateGraph(State)
graph.add_node("triage", triage)
graph.add_node("save_ticket", save_ticket)
graph.add_node("write_answer", write_answer)
graph.add_edge(START, "triage")
graph.add_conditional_edges("triage", lambda s: s["route"], {"ticket": "save_ticket", "answer": "write_answer"})
graph.add_edge("save_ticket", "write_answer")
graph.add_edge("write_answer", END)
agent = graph.compile()


# Step 6 - The REST API that n8n calls
app = FastAPI(title="15_5 Shop agent for n8n")


class Question(BaseModel):
    question: str
    name: str = "Customer"
    email: str = ""


@app.post("/agent/run")
def run(body: Question):
    result = agent.invoke(body.model_dump())
    return {"route": result["route"], "ticket_id": result.get("ticket_id"), "answer": result["answer"]}


uvicorn.run(app, host="0.0.0.0", port=8015)   # 0.0.0.0 so the n8n container can reach it
