# Show an agent's steps in a web page while it works (Streamlit).
# LangGraph's ready-made agent, create_react_agent, runs the tool loop for us
# (it replaced the old AgentExecutor). agent.stream() hands us each step as soon as it
# is done, and we draw it straight away: the tool call, the tool's result, the answer.
#
# Run it:  streamlit run 06_9_streaming_steps_ui.py
# Uses shop.db: run ../10_mcp/10_1_create_database.py once first.

import sqlite3
from datetime import date
from pathlib import Path
import streamlit as st
from dotenv import load_dotenv
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI
from langgraph.prebuilt import create_react_agent

load_dotenv(override=True)

SHOP_DB = Path(__file__).parent.parent / "10_mcp" / "shop.db"


# Step 1: the tools (the same idea as 06_5)
@tool
def get_customer_orders(customer_name: str) -> str:
    """List a customer's orders: order number, product and order date."""
    with sqlite3.connect(SHOP_DB) as con:
        rows = con.execute("SELECT o.id, o.product, o.order_date FROM orders o "
                           "JOIN customers c ON c.id = o.customer_id WHERE c.name = ?",
                           (customer_name,)).fetchall()
    return str(rows)

@tool
def get_warranty_months(product: str) -> int:
    """How many months of warranty a product has (Laptop, Mobile, Keyboard or Mouse)."""
    return {"Laptop": 24, "Mobile": 12, "Keyboard": 12, "Mouse": 6}[product]


# Step 2: the ready-made agent - the model, the tools, and a system prompt
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
agent = create_react_agent(llm, [get_customer_orders, get_warranty_months],
                           prompt=f"You help an online shop's support desk. Today is {date(2026, 12, 5)}.")

# Step 3: the page
st.title("Shop support agent")
question = st.text_input("Question", "Is Asha Rao's mouse still under warranty?")

if st.button("Ask"):
    # Step 4: draw each step as it arrives. recursion_limit is the step limit
    for update in agent.stream({"messages": [("user", question)]},
                               {"recursion_limit": 10}, stream_mode="updates"):
        for node, changes in update.items():
            message = changes["messages"][-1]
            if node == "agent" and message.tool_calls:
                for call in message.tool_calls:
                    st.info(f"Calling **{call['name']}** with {call['args']}")
            elif node == "tools":
                st.write(f"Result from {message.name}: `{message.content}`")
            else:
                st.success(message.content)
