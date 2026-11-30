# The same crash-recovery demo as 08_3, but the checkpoints live in Redis.
#
# A SQLite file belongs to one machine. Redis is a shared server, so when
# your app runs on several machines, ANY of them can resume a saved run,
# as long as it uses the same thread_id.
#
# Only three things change compared with 08_3:
#   1. import RedisSaver instead of SqliteSaver
#   2. connect to a Redis URL instead of a file
#   3. call setup() once on each connection
#
# Needs a Redis server with the JSON and search modules, e.g.:
#   docker run -d --name redis -p 6379:6379 redis/redis-stack-server
#
# Run this script TWICE, exactly like 08_3.

import os
from typing import TypedDict

from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.redis import RedisSaver

REDIS_URL = os.environ.get("REDIS_URL", "redis://localhost:6379")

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


with RedisSaver.from_conn_string(REDIS_URL) as checkpointer:
    checkpointer.setup()                       # prepares Redis (safe to call every time)
    app = graph.compile(checkpointer=checkpointer)

    saved = app.get_state(config)

    if saved.next:
        print("--- RUN 2: found a saved transfer in Redis, next step:", saved.next)
        print("Completed so far:", saved.values["completed_steps"])
        crash_during_credit = False
        result = app.invoke(None, config)      # exactly the same line as in 08_3
        print("Completed steps:", result["completed_steps"])
        checkpointer.delete_thread("transfer-1")   # clean up so the next run starts over
    else:
        print("--- RUN 1: starting a new transfer")
        try:
            app.invoke({"amount": 250, "completed_steps": []}, config, durability="sync")
        except RuntimeError as e:
            print("CRASH:", e)
            print("The debit is saved in Redis. Run this script again to resume.")

# Extra (not used here): Redis can expire old checkpoints automatically, e.g.
#   RedisSaver.from_conn_string(REDIS_URL, ttl={"default_ttl": 60, "refresh_on_read": True})
# keeps a thread for 60 minutes after it was last read.
