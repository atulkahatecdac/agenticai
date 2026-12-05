# Giving the model tools.
# A tool is a normal Python function that the model may ask us to run. Two ways to make one:
#   @tool                        - put it on top of a function
#   StructuredTool.from_function - wrap an existing function, choosing the name and description
# The model decides by itself whether it needs a tool, and which one:
#   "Where is order 103?"                    -> get_order
#   "How long is the warranty on a mouse?"   -> get_warranty_months
#   "Hello!"                                 -> no tool, it just answers
# Uses shop.db: run ../10_mcp/10_1_create_database.py once first.

import sqlite3
from pathlib import Path
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool, StructuredTool
from langchain_core.messages import HumanMessage, ToolMessage

load_dotenv(override=True)

SHOP_DB = Path(__file__).parent.parent / "10_mcp" / "shop.db"


# Step 1: a tool made with @tool - the docstring tells the model what it does
@tool
def get_order(order_id: int) -> str:
    """Look up one order by its number: product, amount, status and order date."""
    with sqlite3.connect(SHOP_DB) as con:
        row = con.execute("SELECT product, amount, status, order_date FROM orders WHERE id = ?",
                          (order_id,)).fetchone()
    if row is None:
        return f"No order {order_id}"
    return f"Order {order_id}: {row[0]}, Rs {row[1]:.0f}, {row[2]}, ordered {row[3]}"


# Step 2: a tool made from an existing function with StructuredTool
def warranty_months(product):
    return {"Laptop": 24, "Mobile": 12, "Keyboard": 12, "Mouse": 6}.get(product, 0)

warranty_tool = StructuredTool.from_function(
    func=warranty_months,
    name="get_warranty_months",
    description="How many months of warranty a product has. Input: Laptop, Mobile, Keyboard or Mouse.",
)

tools = {t.name: t for t in [get_order, warranty_tool]}
print("Tools:", list(tools))

# Step 3: give the tools to the model
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
llm_with_tools = llm.bind_tools(list(tools.values()))

# Step 4: three questions - two need a tool, one doesn't
for question in ["Where is order 103?", "How long is the warranty on a mouse?", "Hello!"]:
    print("\nQUESTION:", question)
    messages = [HumanMessage(question)]
    ai_message = llm_with_tools.invoke(messages)
    messages.append(ai_message)

    # Step 5: if the model asked for tools, run them and send back the results
    for call in ai_message.tool_calls:
        result = tools[call["name"]].invoke(call["args"])
        print(f"  model asked for: {call['name']}({call['args']}) -> {result}")
        messages.append(ToolMessage(content=str(result), tool_call_id=call["id"]))

    # Step 6: the final answer (asked again only if a tool was used)
    final = llm_with_tools.invoke(messages) if ai_message.tool_calls else ai_message
    print("ANSWER:", final.content)
