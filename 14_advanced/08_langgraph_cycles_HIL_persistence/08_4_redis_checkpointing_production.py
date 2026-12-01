# docker run -d --name redis -p 6379:6379 redis/redis-stack-server
from typing import TypedDict

from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.redis import RedisSaver

REDIS_URL = "redis://localhost:6379"

CRASH = False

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


# CONNECT TO REDIS
with RedisSaver.from_conn_string(REDIS_URL) as checkpointer:

    checkpointer.setup()

    app = graph.compile(checkpointer=checkpointer)

    saved = app.get_state(config)

    if saved.next:

        print("\nResuming previous transfer...")

        CRASH = False

        result = app.invoke(None, config)

        print("Transfer completed!")

        # Delete saved checkpoint
        checkpointer.delete_thread("transfer-1")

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
            print("Checkpoint saved in Redis.")
            print("Run the program again to resume.")
