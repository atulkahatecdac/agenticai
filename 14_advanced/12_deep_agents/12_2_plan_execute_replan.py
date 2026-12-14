# 12_2 - Plan -> do one step -> re-plan.
# Asha Rao wants her money back for her mouse. A planner writes the steps; the
# agent does one step at a time with tools and the planner looks again after each.
# Surprise: the policy says the 7-day return period is over - so the refund step
# must become a warranty replacement, instead of ploughing on.

import sqlite3
import warnings
from datetime import date
from pathlib import Path
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_core.messages import HumanMessage, ToolMessage
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

SHOP = Path(__file__).parent.parent / "10_mcp"        # shop.db and the FAQ from module 10
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)   # does the steps
planner = ChatOpenAI(model="gpt-4o", temperature=0)    # plans and re-plans (a stronger model)
TODAY = date(2026, 12, 4)


# Step 1 - Four tools: two read real shop data, two act
@tool
def look_up_orders(customer_name: str) -> str:
    """Look up a customer's orders: product, amount, status and delivery date."""
    with sqlite3.connect(SHOP / "shop.db") as con:
        rows = con.execute("""SELECT o.id, o.product, o.amount, o.status, o.order_date
                              FROM customers c JOIN orders o ON c.id = o.customer_id
                              WHERE c.name = ?""", (customer_name,)).fetchall()
    return str(rows)

@tool
def read_policy() -> str:
    """Read the shop's warranty and return policy for every product."""
    return (SHOP / "data" / "product_faq.txt").read_text(encoding="utf-8")

@tool
def issue_refund(order_id: int) -> str:
    """Refund an order. Only allowed inside the return period."""
    # The code checks the rule itself: the model deciding to refund is not enough
    with sqlite3.connect(SHOP / "shop.db") as con:
        product, delivered = con.execute("SELECT product, order_date FROM orders WHERE id = ?",
                                         (order_id,)).fetchone()
    days = (TODAY - date.fromisoformat(delivered)).days
    return_days = 10 if product == "Keyboard" else 7       # from product_faq.txt
    if days > return_days:
        return f"REFUSED: order {order_id} was delivered {days} days ago; the return period is {return_days} days."
    return f"Refund started for order {order_id}."

@tool
def send_email(to: str, text: str) -> str:
    """Send an email to the customer."""
    return f"Email sent to {to}."          # a demo: nothing is really sent

tools = {t.name: t for t in [look_up_orders, read_policy, issue_refund, send_email]}
doer = llm.bind_tools(list(tools.values()))


# Step 2 - The planner always returns the steps still to do (an empty list = finished)
class Plan(BaseModel):
    steps: list[str]


# Step 3 - Do one step: let the model call tools until the step is done
def do_step(step, notes):
    messages = [HumanMessage(f"Today is 4 December 2026.\nNotes so far: {notes}\nDo ONLY this step: {step}")]
    reply = doer.invoke(messages)
    while reply.tool_calls:
        messages.append(reply)
        for call in reply.tool_calls:
            print(f"   tool: {call['name']}")
            messages.append(ToolMessage(str(tools[call["name"]].invoke(call["args"])), tool_call_id=call["id"]))
        reply = doer.invoke(messages)
    return f"{step} -> {reply.content}"


# Step 4 - Make the first plan
case = ("Asha Rao (asha@example.com) says her mouse stopped working and wants her money back. "
        "Look up her order, check the policy, refund her if allowed, and send her ONE email with the outcome.")
plan = planner.with_structured_output(Plan).invoke(
    f"Plan this support case in 3-4 steps, one short plain sentence each:\n{case}").steps
print("PLAN:", plan)

# Step 5 - Do a step, then re-plan - until no steps are left (at most 6 steps)
notes = []
for _ in range(6):
    if not plan:
        break
    print("\nDOING:", plan[0])
    notes.append(do_step(plan[0], notes))
    plan = planner.with_structured_output(Plan).invoke(
        f"Today is 4 December 2026.\nCase: {case}\nSteps still planned: {plan[1:]}\nDone so far: {notes}\n"
        "Return only the steps still needed, one short plain sentence each. Change or drop any step "
        "the results show is wrong. Return an empty list only when the customer has been emailed."
    ).steps
    print("NEW PLAN:", plan)

print("\nFINISHED.")
