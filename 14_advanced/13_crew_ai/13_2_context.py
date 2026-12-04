# 13_2 - Two agents, one after the other.
# The Order Clerk looks up Asha's orders in shop.db with a tool.
# context=[lookup_task] hands the clerk's result to the Reply Writer.

import sqlite3
from pathlib import Path
from dotenv import load_dotenv
from crewai import Agent, Task, Crew
from crewai.tools import tool

load_dotenv(override=True)

SHOP_DB = Path(__file__).parent.parent / "10_mcp" / "shop.db"   # from 10_mcp/10_1


# Step 1 - A tool the clerk can call
@tool("Look up orders")
def look_up_orders(customer_name: str) -> str:
    """Look up a customer's orders: order id, product, amount, status and delivery date."""
    with sqlite3.connect(SHOP_DB) as con:
        rows = con.execute("""SELECT o.id, o.product, o.amount, o.status, o.order_date
                              FROM customers c JOIN orders o ON c.id = o.customer_id
                              WHERE c.name = ?""", (customer_name,)).fetchall()
    return str(rows)


# Step 2 - Two agents
clerk = Agent(role="Order Clerk", goal="Find the customer's orders",
              backstory="You report what the shop database says, nothing more.",
              tools=[look_up_orders], llm="gpt-4o-mini")
writer = Agent(role="Reply Writer", goal="Write short, friendly replies to customers",
               backstory="You use only the facts you are given. Write money as Rs. 799.", llm="gpt-4o-mini")

# Step 3 - Two tasks; context=[lookup_task] gives the writer the clerk's result
lookup_task = Task(description="Find the orders of {customer}.",
                   expected_output="Each order: id, product, amount, status, date", agent=clerk)
reply_task = Task(description="{customer} asks: {message}\nAnswer using the orders you are given.",
                  expected_output="A reply of at most 3 sentences, signed 'The Shop Team'",
                  agent=writer, context=[lookup_task])

# Step 4 - Run the crew: the tasks run in order
crew = Crew(agents=[clerk, writer], tasks=[lookup_task, reply_task])
result = crew.kickoff(inputs={"customer": "Asha Rao",
                              "message": "When was my mouse delivered, and how much did it cost?"})

print("--- Clerk found ---")
print(lookup_task.output.raw)
print("\n--- Writer replied ---")
print(result)
