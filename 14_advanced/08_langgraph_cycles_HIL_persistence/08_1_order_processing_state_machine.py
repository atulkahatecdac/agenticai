# Cycles: a graph that goes back to a node it has already run.
# Here, process_payment loops back to itself to retry a declined payment.
#
#   START -> inventory --available--> payment --approved--> ship -----> notify -> END
#                |                     |   ^                             ^
#                +--not available--+   +---+ declined, attempts left      |
#                                  v                                      |
#                                failure <---attempts used up             |
#                                  +--------------------------------------+

import csv
import os
from typing import TypedDict

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.3)

MAX_ATTEMPTS = 2

# Stock levels, read from products.csv
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
products = {}
with open(os.path.join(BASE_DIR, "products.csv"), encoding="utf-8") as f:
    for row in csv.DictReader(f):
        products[row["product_id"]] = {
            "name": row["product_name"],
            "stock": int(row["stock_quantity"]),
        }

# Fake payment gateway: what each attempt returns, per order
payments = {
    "ORD-1": ["approved"],
    "ORD-3": ["declined", "approved"],
    "ORD-4": ["declined", "declined"],
}


class OrderState(TypedDict):
    order_id: str
    product_id: str
    quantity: int
    item: str
    attempts: int
    status: str
    message: str


# NODE 1: check inventory
def check_inventory(state):
    product = products[state["product_id"]]
    if product["stock"] >= state["quantity"]:
        status = "available"
    else:
        status = "out_of_stock"
    print("Inventory:", product["name"], "->", status)
    return {"item": product["name"], "status": status}


def inventory_router(state):
    if state["status"] == "available":
        return "payment"
    return "failure"


# NODE 2: process payment (this is the node that can repeat)
def process_payment(state):
    outcomes = payments.get(state["order_id"], ["approved"])
    attempt = state["attempts"]
    result = outcomes[min(attempt, len(outcomes) - 1)]
    print("Payment attempt", attempt + 1, "->", result)
    return {"attempts": attempt + 1, "status": result}


def payment_router(state):
    if state["status"] == "approved":
        return "success"
    if state["attempts"] < MAX_ATTEMPTS:
        return "retry"                # back to payment: this is the cycle
    return "failure"                  # the exit, so the loop can't run forever


# NODE 3: ship the order
def ship_order(state):
    print("Shipping:", state["item"])
    return {"status": "shipped"}


# NODE 4: give up on the order
def fail_order(state):
    print("Order failed")
    return {"status": "failed"}


# NODE 5: the LLM writes the customer message
def notify_customer(state):
    if state["status"] == "shipped":
        prompt = f"In two sentences, tell the customer that order {state['order_id']} ({state['item']}) has shipped."
    else:
        prompt = f"In two sentences, apologise to the customer that order {state['order_id']} ({state['item']}) could not be completed."
    response = llm.invoke(prompt)
    return {"message": response.content}


# BUILD THE GRAPH
graph = StateGraph(OrderState)

graph.add_node("inventory", check_inventory)
graph.add_node("payment", process_payment)
graph.add_node("ship", ship_order)
graph.add_node("failure", fail_order)
graph.add_node("notify", notify_customer)

graph.add_edge(START, "inventory")

graph.add_conditional_edges(
    "inventory",
    inventory_router,
    {"payment": "payment", "failure": "failure"},
)

graph.add_conditional_edges(
    "payment",
    payment_router,
    {
        "success": "ship",
        "retry": "payment",           # the loop
        "failure": "failure",
    },
)

graph.add_edge("ship", "notify")
graph.add_edge("failure", "notify")
graph.add_edge("notify", END)

app = graph.compile()


# TEST ORDERS
orders = [
    ("ORD-1", "P001", 1),   # paid first time -> shipped
    ("ORD-2", "P003", 5),   # only 2 in stock -> failed
    ("ORD-3", "P004", 2),   # declined, then approved -> shipped
    ("ORD-4", "P002", 1),   # declined twice -> failed
]

for order_id, product_id, quantity in orders:
    print("\nProcessing:", order_id)
    result = app.invoke({
        "order_id": order_id,
        "product_id": product_id,
        "quantity": quantity,
        "item": "",
        "attempts": 0,
        "status": "",
        "message": "",
    })
    print("Final status:", result["status"])
    print("Message:", result["message"])
