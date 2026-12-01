from typing import TypedDict

from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver
from langgraph.types import interrupt, Command

from dotenv import load_dotenv

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


# State
class ExpenseState(TypedDict):
    description: str
    amount: int
    status: str


# NODE 1: LLM evaluates the expense
def evaluate_expense(state):

    prompt = f"""
    Evaluate this company expense.

    Expense: {state['description']}
    Amount: {state['amount']}

    Decide:
    - approved: Normal business expense
    - rejected: Clearly personal expense
    - needs_review: Unclear expense

    Return ONLY one word:
    approved, rejected, or needs_review.
    """

    response = llm.invoke(prompt)

    decision = response.content.strip().lower()

    print("LLM decision:", decision)

    return {"status": decision}


# Decide whether human intervention is required
def check_decision(state):

    if state["status"] == "needs_review":
        return "human"

    return "done"


# NODE 2: Human approval
def human_review(state):

    answer = interrupt(
        f"Please review: {state['description']}, "
        f"Amount: {state['amount']}. Approve? (yes/no)"
    )

    if answer.lower() == "yes":
        return {"status": "approved"}

    return {"status": "rejected"}


# BUILD GRAPH
graph = StateGraph(ExpenseState)

graph.add_node("evaluate", evaluate_expense)
graph.add_node("human", human_review)

graph.add_edge(START, "evaluate")

graph.add_conditional_edges(
    "evaluate",
    check_decision,
    {
        "human": "human",
        "done": END
    }
)

graph.add_edge("human", END)

# Compile with checkpointer
app = graph.compile(checkpointer=MemorySaver())


# TEST EXPENSES
expenses = [
    ("Team lunch after project meeting", 2000),
    ("Personal holiday shopping", 5000),
    ("Laptop accessory", 8000)
]


for i, (description, amount) in enumerate(expenses):

    print("\nExpense:", description)

    config = {
        "configurable": {"thread_id": f"expense-{i}"}
    }

    result = app.invoke(
        {
            "description": description,
            "amount": amount,
            "status": ""
        },
        config
    )

    # Check whether human intervention is required
    if "__interrupt__" in result:

        print("Human review required!")

        answer = input("Approve? (yes/no): ")

        result = app.invoke(
            Command(resume=answer),
            config
        )

    print("Final decision:", result["status"])
