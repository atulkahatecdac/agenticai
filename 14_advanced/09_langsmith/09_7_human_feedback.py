# Step 7 - Human feedback.
#
# Run the assistant once, show the answer, ask a person to rate it (1 or 0)
# and attach that rating to the run in LangSmith. Bad answers found this way
# can be added to the dataset as new test questions.

import csv
from pathlib import Path
from typing import TypedDict
from uuid import uuid4

from dotenv import load_dotenv
from langsmith import Client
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
                return {"plan": customer["plan"]}
    raise ValueError("Customer ID not found")


# Node 2: Load the policy that matches the plan
def load_policy(state: InsuranceState):
    if state["plan"] == "Comprehensive":
        policy_file = DATA_FOLDER / "comprehensive_policy.txt"
    else:
        policy_file = DATA_FOLDER / "basic_policy.txt"
    return {"policy_text": policy_file.read_text(encoding="utf-8")}


# Node 3: Ask the LLM to answer from the policy
def generate_answer(state: InsuranceState):
    prompt = f"""
You are a friendly car insurance customer-support assistant.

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


# Build the graph
graph = StateGraph(InsuranceState)
graph.add_node("lookup_customer", lookup_customer)
graph.add_node("load_policy", load_policy)
graph.add_node("generate_answer", generate_answer)
graph.add_edge(START, "lookup_customer")
graph.add_edge("lookup_customer", "load_policy")
graph.add_edge("load_policy", "generate_answer")
graph.add_edge("generate_answer", END)
app = graph.compile()

# Run the assistant with our own run ID, so we can attach feedback to it later
run_id = uuid4()
question = "A stone cracked my windscreen. Am I covered?"

result = app.invoke(
    {"customer_id": "C001", "question": question,
     "plan": "", "policy_text": "", "answer": ""},
    config={"run_id": run_id, "run_name": "insurance-human-feedback"},
)
wait_for_all_tracers()

print("\nQuestion:", question)
print("Plan:", result["plan"])
print("Assistant answer:", result["answer"])

# Ask a person to rate the answer
rating = input("\nRate the answer - 1 = good, 0 = poor: ").strip()
while rating not in ["0", "1"]:
    rating = input("Please enter 1 or 0: ").strip()
comment = input("Optional comment: ").strip()

# Attach the rating to the run in LangSmith
client = Client()
client.create_feedback(run_id=run_id, key="human_rating",
                       score=int(rating), comment=comment or None)

print("\nFeedback sent. Open LangSmith -> Tracing -> 'insurance-human-feedback'")
print("and look at its Feedback tab.")
