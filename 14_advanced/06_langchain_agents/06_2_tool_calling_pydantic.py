# Two uses of Pydantic with tools:
#   1. check the tool's inputs  - an order number must be between 100 and 999
#   2. shape the final answer   - the agent's reply as an object with typed fields
# Uses shop.db: run ../10_mcp/10_1_create_database.py once first.

import sqlite3
from pathlib import Path
from dotenv import load_dotenv
from pydantic import BaseModel, Field, ValidationError
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage, ToolMessage

load_dotenv(override=True)

SHOP_DB = Path(__file__).parent.parent / "10_mcp" / "shop.db"


# Step 1: the tool's inputs, with rules - the model sees them too
class OrderInput(BaseModel):
    order_id: int = Field(ge=100, le=999, description="The order number, e.g. 103")


@tool("get_order", args_schema=OrderInput)
def get_order(order_id: int) -> str:
    """Look up one order by its number: product, amount, status and order date."""
    with sqlite3.connect(SHOP_DB) as con:
        row = con.execute("SELECT product, amount, status, order_date FROM orders WHERE id = ?",
                          (order_id,)).fetchone()
    return f"{row[0]}, Rs {row[1]:.0f}, {row[2]}, ordered {row[3]}" if row else f"No order {order_id}"


# A bad input never reaches our function - Pydantic stops it first
try:
    get_order.invoke({"order_id": 7})
except ValidationError as error:
    print("Order 7 stopped:", error.errors()[0]["msg"])


# Step 2: the shape of the final answer
class OrderReply(BaseModel):
    order_id: int
    product: str
    amount: int
    status: str
    reply_to_customer: str = Field(description="One friendly sentence")


# Step 3: let the model call the tool
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
messages = [HumanMessage("Hi, this is Rahul. What's happening with my order 103?")]
ai_message = llm.bind_tools([get_order]).invoke(messages)
messages.append(ai_message)
for call in ai_message.tool_calls:
    result = get_order.invoke(call["args"])
    print(f"model asked for: {call['name']}({call['args']}) -> {result}")
    messages.append(ToolMessage(content=result, tool_call_id=call["id"]))

# Step 4: ask for the final answer in our shape
answer = llm.with_structured_output(OrderReply, method="function_calling").invoke(messages)
print(answer)
print("Amount is a real number:", answer.amount + 1)
