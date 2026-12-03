# Step 6 - A/B testing: which version is better?
#
# Two prompt styles, the same (fixed) assistant, the same dataset and the
# same two scorers from 09_4:
#   Variant A: friendly, explains in detail
#   Variant B: short and direct
# Both can be correct - the length rule shows which one stays short.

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


# Node 2: Load the policy that matches the plan
def load_policy(state: InsuranceState):
    if state["plan"] == "Comprehensive":
        policy_file = DATA_FOLDER / "comprehensive_policy.txt"
    else:
        policy_file = DATA_FOLDER / "basic_policy.txt"
    return {"policy_text": policy_file.read_text(encoding="utf-8")}


# Node 3, variant A: friendly and explanatory
def generate_answer_a(state: InsuranceState):
    prompt = f"""
You are a friendly car insurance customer-support assistant.

Explain the answer clearly and politely.
Provide a little detail to help the customer understand.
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


# Node 3, variant B: short and direct
def generate_answer_b(state: InsuranceState):
    prompt = f"""
You are a car insurance customer-support assistant.

Give a short, direct answer.
Use simple language and avoid unnecessary explanation.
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


# Build one graph per variant - only the generate_answer node differs
def build_assistant(generate_answer):
    graph = StateGraph(InsuranceState)
    graph.add_node("lookup_customer", lookup_customer)
    graph.add_node("load_policy", load_policy)
    graph.add_node("generate_answer", generate_answer)
    graph.add_edge(START, "lookup_customer")
    graph.add_edge("lookup_customer", "load_policy")
    graph.add_edge("load_policy", "generate_answer")
    graph.add_edge("generate_answer", END)
    return graph.compile()

app_a = build_assistant(generate_answer_a)
app_b = build_assistant(generate_answer_b)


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

def target_a(inputs):
    return ask(app_a, inputs)

def target_b(inputs):
    return ask(app_b, inputs)


# Scorer 1 - a rule: is the answer short enough?
def concise_answer(outputs):
    word_count = len(outputs["answer"].split())
    return {"key": "concise", "score": word_count <= 80,
            "comment": f"Answer contains {word_count} words."}


# Scorer 2 - an LLM judge: does the answer mean the same as the expected one?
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


# Run both variants on the same dataset, with the same scorers
print("\n--- Running variant A (friendly) ---")
results_a = evaluate(target_a, data=DATASET_NAME,
                     evaluators=[concise_answer, correctness_llm_judge],
                     experiment_prefix="insurance-ab-A-friendly")

print("\n--- Running variant B (short) ---")
results_b = evaluate(target_b, data=DATASET_NAME,
                     evaluators=[concise_answer, correctness_llm_judge],
                     experiment_prefix="insurance-ab-B-short")

print("\nVariant A experiment:", results_a.experiment_name)
print("Variant B experiment:", results_b.experiment_name)
print("In LangSmith: open the dataset, tick both experiments, click Compare.")
