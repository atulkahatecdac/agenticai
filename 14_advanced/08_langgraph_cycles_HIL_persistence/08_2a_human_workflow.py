from typing import TypedDict

from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver
from langgraph.types import interrupt, Command


# State
class ExpenseState(TypedDict):
    description: str
    amount: int
    status: str


# NODE: Ask human to approve the expense
def approve_expense(state):

    # On resume this node runs again from the top, so these lines print twice
    print("Expense:", state["description"])
    print("Amount:", state["amount"])

    # Pause graph and wait for human decision
    answer = interrupt("Approve this expense? (yes/no)")

    return {"status": answer}


# BUILD GRAPH
graph = StateGraph(ExpenseState)

graph.add_node("approval", approve_expense)

graph.add_edge(START, "approval")
graph.add_edge("approval", END)

# Checkpointer is required for pausing and resuming
app = graph.compile(checkpointer=MemorySaver())


# RUN GRAPH
config = {"configurable": {"thread_id": "expense-1"}}

result = app.invoke(
    {
        "description": "Office laptop",
        "amount": 65000,
        "status": ""
    },
    config
)

# Check whether graph is waiting for human input
if "__interrupt__" in result:

    print("\nGraph paused. Waiting for human decision.")

    answer = input("Approve expense? (yes/no): ")

    # Resume graph with human's answer
    result = app.invoke(
        Command(resume=answer),
        config
    )

print("\nFinal status:", result["status"])
