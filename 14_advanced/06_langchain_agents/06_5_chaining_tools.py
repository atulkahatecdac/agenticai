# Chaining tools: each tool's answer is the next tool's input.
#   customer name -> her orders -> the warranty for that product -> the date it ends
# No single tool can answer "Is Asha's mouse still under warranty?" - the agent chains three.
# parallel_tool_calls=False: one tool at a time, so the model waits for each result
# instead of guessing the next tool's input.
# Uses shop.db: run ../10_mcp/10_1_create_database.py once first.

import sqlite3
from datetime import date
from pathlib import Path
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool
from langchain_core.messages import SystemMessage, HumanMessage, ToolMessage

load_dotenv(override=True)

SHOP_DB = Path(__file__).parent.parent / "10_mcp" / "shop.db"


# Step 1: tool - customer name -> orders
@tool
def get_customer_orders(customer_name: str) -> str:
    """List a customer's orders: order number, product and order date."""
    with sqlite3.connect(SHOP_DB) as con:
        rows = con.execute("SELECT o.id, o.product, o.order_date FROM orders o "
                           "JOIN customers c ON c.id = o.customer_id WHERE c.name = ?",
                           (customer_name,)).fetchall()
    return str(rows)


# Step 2: tool - product -> warranty months
@tool
def get_warranty_months(product: str) -> int:
    """How many months of warranty a product has (Laptop, Mobile, Keyboard or Mouse)."""
    return {"Laptop": 24, "Mobile": 12, "Keyboard": 12, "Mouse": 6}[product]


# Step 3: tool - order date + months -> the date the warranty ends (plain Python)
@tool
def warranty_end_date(order_date: str, months: int) -> str:
    """The date a warranty ends. order_date as YYYY-MM-DD."""
    start = date.fromisoformat(order_date)
    month = start.month - 1 + months
    return str(start.replace(year=start.year + month // 12, month=month % 12 + 1))


tools = {t.name: t for t in [get_customer_orders, get_warranty_months, warranty_end_date]}
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0).bind_tools(list(tools.values()),
                                                                parallel_tool_calls=False)

# Step 4: the agent loop - the model picks the next tool from the last result
messages = [SystemMessage(f"Today is {date(2026, 12, 5)}."),
            HumanMessage("Is Asha Rao's mouse still under warranty?")]
for _ in range(6):                                  # step limit
    ai_message = llm.invoke(messages)
    messages.append(ai_message)
    if not ai_message.tool_calls:
        break
    for call in ai_message.tool_calls:
        result = tools[call["name"]].invoke(call["args"])
        print(f"{call['name']}({call['args']}) -> {result}")
        messages.append(ToolMessage(content=str(result), tool_call_id=call["id"]))

print("\nANSWER:", ai_message.content)
