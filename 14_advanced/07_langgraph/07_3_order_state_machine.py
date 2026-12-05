# An order-processing state machine - no LLM, just states and arrows.
#   check stock -> take payment -> pack -> ship
# Payment can fail: the graph goes to a retry state, tries again,
# and gives up in a "failed" state after MAX_ATTEMPTS.

from typing import TypedDict
from langgraph.graph import StateGraph, START, END

MAX_ATTEMPTS = 3


# Step 1: the state - "status" is the state of the order
class OrderState(TypedDict):
    order_id: int
    in_stock: bool
    payment_results: list    # what the bank answers on each try (fixed, for the demo)
    attempts: int
    status: str


# Step 2: one node per state of the order
def check_stock(state):
    status = "in stock" if state["in_stock"] else "out of stock"
    print(f"Order {state['order_id']}: {status}")
    return {"status": status}

def take_payment(state):
    result = state["payment_results"][state["attempts"]]
    print(f"  payment try {state['attempts'] + 1}: {result}")
    return {"attempts": state["attempts"] + 1, "status": "paid" if result == "ok" else "payment failed"}

def retry(state):
    print("  waiting, then trying the payment again")
    return {"status": "retrying"}

def ship(state):
    print("  packed and shipped")
    return {"status": "shipped"}

def fail(state):
    print("  order cancelled, customer told by email")
    return {"status": "failed"}


# Step 3: the arrows that choose
def after_stock(state):
    return "take_payment" if state["status"] == "in stock" else "fail"

def after_payment(state):
    if state["status"] == "paid":
        return "ship"
    if state["attempts"] < MAX_ATTEMPTS:
        return "retry"
    return "fail"


# Step 4: build the graph - "ship" and "fail" are the two terminal states
graph = StateGraph(OrderState)
graph.add_node("check_stock", check_stock)
graph.add_node("take_payment", take_payment)
graph.add_node("retry", retry)
graph.add_node("ship", ship)
graph.add_node("fail", fail)

graph.add_edge(START, "check_stock")
graph.add_conditional_edges("check_stock", after_stock, ["take_payment", "fail"])
graph.add_conditional_edges("take_payment", after_payment, ["ship", "retry", "fail"])
graph.add_edge("retry", "take_payment")     # the loop back
graph.add_edge("ship", END)
graph.add_edge("fail", END)
app = graph.compile()


# Step 5: three orders, three endings
orders = [
    {"order_id": 103, "in_stock": True, "payment_results": ["declined", "ok"]},
    {"order_id": 104, "in_stock": True, "payment_results": ["declined", "declined", "declined"]},
    {"order_id": 105, "in_stock": False, "payment_results": []},
]
for order in orders:
    result = app.invoke({**order, "attempts": 0, "status": "new"})
    print("Final status:", result["status"], "\n")
