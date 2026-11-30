# Human-in-the-loop: pause the graph and let a person decide.
#
# The LLM checks each expense. Clear cases are approved or rejected
# automatically. Unclear ones go to a human:
#   1. interrupt(...)            pauses the graph and hands the details to us
#   2. a checkpointer            remembers where the graph paused
#   3. Command(resume=...)       continues the graph with the human's answer

import warnings
from typing import Literal, TypedDict

from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver
from langgraph.types import interrupt, Command

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


class ExpenseState(TypedDict):
    description: str
    amount: float
    status: str
    notes: str


# What the LLM must return: exactly one of three decisions
class ExpenseDecision(BaseModel):
    decision: Literal["approved", "rejected", "needs_review"]
    reason: str


expense_llm = llm.with_structured_output(ExpenseDecision)


# NODE 1: the LLM evaluates the expense
def evaluate_expense(state):
    prompt = f"""Evaluate this expense against company policy.
approved: a normal business expense.
rejected: clearly personal or against policy (alcohol, gifts, luxury items).
needs_review: unclear - a human should decide.

Expense: {state['description']}
Amount: ${state['amount']}"""
    result = expense_llm.invoke(prompt)
    print("LLM decision:", result.decision, "-", result.reason)
    return {"status": result.decision, "notes": result.reason}


def route(state):
    if state["status"] == "needs_review":
        return "human"
    return "done"


# NODE 2: ask a human
def human_review(state):
    # The graph PAUSES here. The dictionary goes back to whoever called invoke().
    decision = interrupt({"expense": state["description"], "amount": state["amount"]})
    # When we resume, interrupt() returns the human's answer.
    return {"status": decision["status"], "notes": decision["notes"]}


graph = StateGraph(ExpenseState)
graph.add_node("evaluate", evaluate_expense)
graph.add_node("human", human_review)

graph.add_edge(START, "evaluate")
graph.add_conditional_edges("evaluate", route, {"human": "human", "done": END})
graph.add_edge("human", END)

# A checkpointer is required: it saves the graph while it waits for the human
app = graph.compile(checkpointer=MemorySaver())


expenses = [
    ("Team lunch after a sprint review", 45),
    ("Bottle of whiskey as a client gift", 250),
    ("Ergonomic monitor arm for my home office", 650),
]

for i, (description, amount) in enumerate(expenses, start=1):
    print(f"\nExpense {i}: {description} (${amount})")

    # Each expense is a separate run, identified by its thread_id
    config = {"configurable": {"thread_id": f"expense-{i}"}}
    result = app.invoke(
        {"description": description, "amount": amount, "status": "", "notes": ""},
        config,
    )

    # Did the graph pause for a human?
    if "__interrupt__" in result:
        print("PAUSED - waiting for a human decision")
        answer = input("Approve? (y/n): ").strip().lower()
        status = "approved" if answer == "y" else "rejected"
        notes = input("Notes: ").strip()

        # Resume the same thread with the human's decision
        result = app.invoke(Command(resume={"status": status, "notes": notes}), config)

    print("Final status:", result["status"], "-", result["notes"])
