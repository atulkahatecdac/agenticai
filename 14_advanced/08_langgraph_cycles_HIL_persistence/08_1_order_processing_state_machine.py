from typing import TypedDict
from langgraph.graph import StateGraph, START, END

MAX_ATTEMPTS = 2


# State
class OrderState(TypedDict):
    order_id: str
    attempts: int
    payments: list
    status: str


# NODE 1: Process payment
def process_payment(state):

    attempt = state["attempts"]

    result = state["payments"][attempt]

    print("Payment attempt", attempt + 1, "->", result)

    return {
        "attempts": attempt + 1,
        "status": result
    }


# Decide what to do after payment
def payment_router(state):

    if state["status"] == "approved":
        return "ship"

    if state["attempts"] < MAX_ATTEMPTS:
        return "payment"       # Try again

    return "failure"           # Give up


# NODE 2: Ship order
def ship_order(state):

    print("Order shipped!")

    return {"status": "shipped"}


# NODE 3: Payment failure
def fail_order(state):

    print("Payment failed. Order cancelled.")

    return {"status": "failed"}


# BUILD GRAPH
graph = StateGraph(OrderState)

graph.add_node("payment", process_payment)
graph.add_node("ship", ship_order)
graph.add_node("failure", fail_order)

graph.add_edge(START, "payment")

graph.add_conditional_edges(
    "payment",
    payment_router,
    {
        "payment": "payment",
        "ship": "ship",
        "failure": "failure"
    }
)

graph.add_edge("ship", END)
graph.add_edge("failure", END)

app = graph.compile()


# TEST 1: First payment fails, second succeeds
print("\nORDER ORD-3")

result = app.invoke({
    "order_id": "ORD-3",
    "attempts": 0,
    "payments": ["declined", "approved"],
    "status": ""
})

print("Final status:", result["status"])


# TEST 2: Both payment attempts fail
print("\nORDER ORD-4")

result = app.invoke({
    "order_id": "ORD-4",
    "attempts": 0,
    "payments": ["declined", "declined"],
    "status": ""
})

print("Final status:", result["status"])
