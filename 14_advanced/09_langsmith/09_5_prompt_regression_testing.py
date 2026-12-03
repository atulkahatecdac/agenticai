# Step 5 - Regression testing: did the change help?
#
# Run two versions of the assistant on exactly the same dataset, with the
# same LLM judge, then compare their correctness scores in LangSmith.
#   v1: the bug from 09_2 - always loads the Basic policy
#   v2: the fix - loads the policy that matches the customer's plan

import csv
from pathlib import Path
from typing import TypedDict

from dotenv import load_dotenv
from langsmith import evaluate
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END

load_dotenv(override=True)

DATASET_NAME = "insurance-support-evaluation"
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


# Node 2, version 1: the bug - always the Basic policy
def load_policy_v1(state: InsuranceState):
    policy_file = DATA_FOLDER / "basic_policy.txt"
    return {"policy_text": policy_file.read_text(encoding="utf-8")}


# Node 2, version 2: the fix - the policy that matches the plan
def load_policy_v2(state: InsuranceState):
    if state["plan"] == "Comprehensive":
        policy_file = DATA_FOLDER / "comprehensive_policy.txt"
    else:
        policy_file = DATA_FOLDER / "basic_policy.txt"
    return {"policy_text": policy_file.read_text(encoding="utf-8")}


# Node 3: Ask the LLM to answer from the policy (same in both versions)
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


# Build one graph per version - only the load_policy node differs
def build_assistant(load_policy):
    graph = StateGraph(InsuranceState)
    graph.add_node("lookup_customer", lookup_customer)
    graph.add_node("load_policy", load_policy)
    graph.add_node("generate_answer", generate_answer)
    graph.add_edge(START, "lookup_customer")
    graph.add_edge("lookup_customer", "load_policy")
    graph.add_edge("load_policy", "generate_answer")
    graph.add_edge("generate_answer", END)
    return graph.compile()

app_v1 = build_assistant(load_policy_v1)
app_v2 = build_assistant(load_policy_v2)


# The targets: evaluate() calls one of these once per test question
def ask(app, inputs):
    result = app.invoke({
        "customer_id": inputs["customer_id"],
        "question": inputs["question"],
        "plan": "",
        "policy_text": "",
        "answer": "",
    })
    return {"answer": result["answer"]}

def target_v1(inputs):
    return ask(app_v1, inputs)

def target_v2(inputs):
    return ask(app_v2, inputs)


# The LLM judge: does the answer mean the same as the expected one?
judge_llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

def correctness_llm_judge(inputs, outputs, reference_outputs):
    prompt = f"""
You are evaluating an insurance customer-support assistant.

Compare the assistant's answer with the expected answer.

Customer question:
{inputs['question']}

Expected answer:
{reference_outputs['answer']}

Assistant's answer:
{outputs['answer']}

Is the assistant's answer factually consistent with the expected answer?

Allow different wording, but do not allow incorrect coverage information.

Reply with only YES or NO.
"""
    response = judge_llm.invoke(prompt)
    return {"key": "correctness",
            "score": response.content.strip().upper().startswith("YES"),
            "comment": response.content}


# Run both versions on the same dataset, with the same judge
print("\n--- Running v1 (buggy) ---")
v1_results = evaluate(target_v1, data=DATASET_NAME,
                      evaluators=[correctness_llm_judge],
                      experiment_prefix="insurance-v1")

print("\n--- Running v2 (fixed) ---")
v2_results = evaluate(target_v2, data=DATASET_NAME,
                      evaluators=[correctness_llm_judge],
                      experiment_prefix="insurance-v2")

print("\nv1 experiment:", v1_results.experiment_name)
print("v2 experiment:", v2_results.experiment_name)
print("In LangSmith: open the dataset, tick both experiments, click Compare.")
