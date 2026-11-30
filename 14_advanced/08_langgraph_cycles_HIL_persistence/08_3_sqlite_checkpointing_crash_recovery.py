# Crash recovery with a SQLite checkpointer.
#
# A bank transfer has two steps: debit, then credit.
# Run this script TWICE:
#   Run 1: debit succeeds, then the program crashes during credit.
#          The checkpoint after debit is already saved in SQLite.
#   Run 2: a brand-new process finds the saved run (same thread_id),
#          skips the debit and only runs credit.
# The database file is deleted once a transfer completes, so a third run starts over.

import os
from typing import TypedDict

from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.sqlite import SqliteSaver

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "bank_transfer_checkpoints.sqlite")

config = {"configurable": {"thread_id": "transfer-1"}}

crash_during_credit = True        # set to False below when we are resuming


class TransferState(TypedDict):
    amount: float
    completed_steps: list[str]


def debit_account(state):
    print("Debiting account:", state["amount"])
    return {"completed_steps": state["completed_steps"] + ["debit"]}


def credit_account(state):
    if crash_during_credit:
        raise RuntimeError("Simulated crash during credit!")
    print("Crediting account:", state["amount"])
    return {"completed_steps": state["completed_steps"] + ["credit"]}


graph = StateGraph(TransferState)
graph.add_node("debit", debit_account)
graph.add_node("credit", credit_account)
graph.add_edge(START, "debit")
graph.add_edge("debit", "credit")
graph.add_edge("credit", END)


with SqliteSaver.from_conn_string(DB_PATH) as checkpointer:
    app = graph.compile(checkpointer=checkpointer)

    # Is there an unfinished run for this thread_id in the database?
    saved = app.get_state(config)

    if saved.next:
        print("--- RUN 2: found a saved transfer, next step:", saved.next)
        print("Completed so far:", saved.values["completed_steps"])
        crash_during_credit = False
        result = app.invoke(None, config)      # None = resume, don't start fresh
        print("Completed steps:", result["completed_steps"])
        finished = True
    else:
        print("--- RUN 1: starting a new transfer")
        try:
            # durability="sync": write each checkpoint before moving to the next node
            app.invoke({"amount": 250, "completed_steps": []}, config, durability="sync")
        except RuntimeError as e:
            print("CRASH:", e)
            print("The debit is saved in SQLite. Run this script again to resume.")
        finished = False

# Clean up so the next run starts a new transfer
if finished:
    os.remove(DB_PATH)
