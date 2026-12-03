# Step 2 - Trace a LangGraph insurance assistant in LangSmith.
#
# Three nodes: look up the customer, load the policy, generate the answer.
# Rahul (C001) has Comprehensive insurance, but this v1 has a deliberate bug:
# it always loads the Basic policy. Open the trace and find the wrong node.

import csv
from pathlib import Path
from typing import TypedDict

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from langchain_core.tracers.langchain import wait_for_all_tracers

load_dotenv(override=True)

DATA_FOLDER = Path(__file__).resolve().parent / "data"

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


# The state passed from node to node
class InsuranceState(TypedDict):
    customer_id: str
    question: str
    plan: str
    policy_text: str
    answer: str


# Node 1: Look up the customer's plan
def lookup_customer(state: InsuranceState):
    with open(DATA_FOLDER / "customers.csv", newline="", encoding="utf-8") as f:
        for customer in csv.DictReader(f):
            if customer["customer_id"] == state["customer_id"]:
                print("Customer:", customer["customer_name"], "-", customer["plan"])
                return {"plan": customer["plan"]}
    raise ValueError("Customer ID not found")


# Node 2: Load the policy - DELIBERATE BUG: always the Basic policy
def load_policy(state: InsuranceState):
    policy_file = DATA_FOLDER / "basic_policy.txt"
    print("Policy loaded:", policy_file.name)
    return {"policy_text": policy_file.read_text(encoding="utf-8")}


# Node 3: Ask the LLM to answer from the policy
def generate_answer(state: InsuranceState):
    prompt = f"""
You are a car insurance customer-support assistant.

Answer using ONLY the policy text below.
Do not invent coverage or guarantee claim approval.

Customer plan:
{state['plan']}

Customer question:
{state['question']}

Policy text:
{state['policy_text']}
"""
    response = llm.invoke(prompt)
    return {"answer": response.content}


# Build the graph: START -> lookup_customer -> load_policy -> generate_answer -> END
graph = StateGraph(InsuranceState)
graph.add_node("lookup_customer", lookup_customer)
graph.add_node("load_policy", load_policy)
graph.add_node("generate_answer", generate_answer)
graph.add_edge(START, "lookup_customer")
graph.add_edge("lookup_customer", "load_policy")
graph.add_edge("load_policy", "generate_answer")
graph.add_edge("generate_answer", END)
app = graph.compile()

# Run it - LangSmith records the whole run as one trace named "insurance-v1"
result = app.invoke(
    {
        "customer_id": "C001",
        "question": "A stone cracked my windscreen. Am I covered?",
        "plan": "",
        "policy_text": "",
        "answer": "",
    },
    config={"run_name": "insurance-v1", "tags": ["insurance-demo", "v1"]},
)
wait_for_all_tracers()

print("\nCustomer plan:", result["plan"])
print("Assistant answer:", result["answer"])
print("\nOpen LangSmith -> Tracing -> your project -> trace 'insurance-v1'")
print("Expand it: which of the three nodes introduced the error?")
