from typing import TypedDict

from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.sqlite import SqliteSaver
from pathlib import Path


# Set True for first run, False for second run
CRASH = True

# Store checkpoint sqlite in current directory
DB_PATH = Path(__file__).resolve().parent / "checkpoints.sqlite"

config = {
    "configurable": {"thread_id": "transfer-1"}
}


# State
class TransferState(TypedDict):
    amount: int


# NODE 1: Debit account
def debit(state):

    print("Debiting account:", state["amount"])

    return {}


# NODE 2: Credit account
def credit(state):

    if CRASH:
        raise RuntimeError("Simulated crash!")

    print("Crediting account:", state["amount"])

    return {}


# BUILD GRAPH
graph = StateGraph(TransferState)

graph.add_node("debit", debit)
graph.add_node("credit", credit)

graph.add_edge(START, "debit")
graph.add_edge("debit", "credit")
graph.add_edge("credit", END)


# COMPILE WITH SQLITE CHECKPOINTER
with SqliteSaver.from_conn_string(DB_PATH) as checkpointer:

    app = graph.compile(checkpointer=checkpointer)

    saved = app.get_state(config)

    if saved.next:

        print("\nResuming previous transfer...")

        print("Next step:", saved.next)

        # Resume from saved checkpoint
        result = app.invoke(None, config)

    else:

        print("\nStarting new transfer...")

        try:
            app.invoke(
                {"amount": 250},
                config,
                durability="sync"
            )

        except RuntimeError as e:
            print("CRASH:", e)
            print("Checkpoint saved. Run again to resume.")
