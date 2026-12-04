
"""
STEP 5 – Application regression testing.

Run v1 and v2 against exactly the same dataset.

v1 contains the wrong-policy bug.
v2 selects the correct policy based on the customer's plan.

Compare the correctness scores in LangSmith.
"""

from pathlib import Path
import csv
import os

from dotenv import load_dotenv
from langsmith import evaluate
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from typing import TypedDict


# --------------------------------------------------
# 1. Load environment variables
# --------------------------------------------------

CURRENT_FOLDER = Path(__file__).resolve().parent
DATA_FOLDER = CURRENT_FOLDER / "data"

load_dotenv(override=True)


# --------------------------------------------------
# 2. LangGraph state
# --------------------------------------------------

class InsuranceState(TypedDict):
    customer_id: str
    question: str
    plan: str
    policy_text: str
    answer: str


# --------------------------------------------------
# 3. Node 1 – Look up customer
# --------------------------------------------------

def lookup_customer(state: InsuranceState):

    with open(DATA_FOLDER / "customers.csv",
              newline="", encoding="utf-8") as f:

        for customer in csv.DictReader(f):

            if customer["customer_id"] == state["customer_id"]:
                return {"plan": customer["plan"]}

    raise ValueError("Customer ID not found")


# --------------------------------------------------
# 4. Node 2 – Load insurance policy
# --------------------------------------------------

def load_policy_v1(state: InsuranceState):

    # Deliberate bug: always load Basic policy
    policy_file = DATA_FOLDER / "basic_policy.txt"

    policy_text = policy_file.read_text(encoding="utf-8")

    return {"policy_text": policy_text}


def load_policy_v2(state: InsuranceState):

    # Load policy according to customer's plan
    if state["plan"].lower() == "comprehensive":
        policy_file = DATA_FOLDER / "comprehensive_policy.txt"
    else:
        policy_file = DATA_FOLDER / "basic_policy.txt"

    policy_text = policy_file.read_text(encoding="utf-8")

    return {"policy_text": policy_text}


# --------------------------------------------------
# 5. Node 3 – Generate answer
# --------------------------------------------------

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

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


# --------------------------------------------------
# 6. Build LangGraph application
# --------------------------------------------------

def build_assistant(policy_version: str):

    graph = StateGraph(InsuranceState)

    graph.add_node("lookup_customer", lookup_customer)

    if policy_version == "v1":
        graph.add_node("load_policy", load_policy_v1)
    else:
        graph.add_node("load_policy", load_policy_v2)

    graph.add_node("generate_answer", generate_answer)

    graph.add_edge(START, "lookup_customer")
    graph.add_edge("lookup_customer", "load_policy")
    graph.add_edge("load_policy", "generate_answer")
    graph.add_edge("generate_answer", END)

    return graph.compile()


# --------------------------------------------------
# 7. Target function for evaluation
# --------------------------------------------------

def make_target(policy_version: str):

    app = build_assistant(policy_version)

    def target(inputs: dict) -> dict:

        result = app.invoke({
            "customer_id": inputs["customer_id"],
            "question": inputs["question"],
            "plan": "",
            "policy_text": "",
            "answer": ""
        })

        return {"answer": result["answer"]}

    return target


# --------------------------------------------------
# 8. LLM judge – Check answer correctness
# --------------------------------------------------

judge_llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

def correctness_llm_judge(
    inputs: dict,
    outputs: dict,
    reference_outputs: dict
) -> dict:

    answer = outputs["answer"]

    prompt = f"""
You are evaluating an insurance customer-support assistant.

Compare the assistant's answer with the expected answer.

Customer question:
{inputs['question']}

Expected answer:
{reference_outputs['answer']}

Assistant's answer:
{answer}

Is the assistant's answer factually consistent with the expected answer?

Allow different wording, but do not allow incorrect coverage information.

Reply with only YES or NO.
"""

    response = judge_llm.invoke(prompt)
    verdict = response.content.strip().upper()

    return {
        "key": "correctness",
        "score": verdict.startswith("YES"),
        "comment": response.content
    }


# --------------------------------------------------
# 9. Run application regression testing
# --------------------------------------------------

DATASET_NAME = "insurance-support-evaluation"   # created by 09_3

print("\nRunning V1 evaluation...")

v1_results = evaluate(
    make_target("v1"),
    data=DATASET_NAME,
    evaluators=[correctness_llm_judge],
    experiment_prefix="insurance-app-v1",
    max_concurrency=1,
)


print("\nRunning V2 evaluation...")

v2_results = evaluate(
    make_target("v2"),
    data=DATASET_NAME,
    evaluators=[correctness_llm_judge],
    experiment_prefix="insurance-app-v2",
    max_concurrency=1,
)


# --------------------------------------------------
# 10. Display results
# --------------------------------------------------

print("\n========== REGRESSION TEST RESULTS ==========")

print("V1 experiment:", v1_results.experiment_name)
print("V2 experiment:", v2_results.experiment_name)

print("\nBoth application versions were evaluated using the same dataset.")

print("Open LangSmith and compare the correctness scores.")
