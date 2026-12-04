# 13_4 - A crew with a manager.
# Normally the tasks run in a fixed order. Here a Support Manager decides which
# specialist to ask, reads their answers, and makes the final call on Asha's case.

import sqlite3
from pathlib import Path
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process
from crewai.tools import tool

load_dotenv(override=True)

SHOP = Path(__file__).parent.parent / "10_mcp"   # shop.db and the FAQ from module 10


# Step 1 - Two tools: one reads the orders, one reads the policy
@tool("Look up orders")
def look_up_orders(customer_name: str) -> str:
    """Look up a customer's orders: order id, product, amount, status and delivery date."""
    with sqlite3.connect(SHOP / "shop.db") as con:
        rows = con.execute("""SELECT o.id, o.product, o.amount, o.status, o.order_date
                              FROM customers c JOIN orders o ON c.id = o.customer_id
                              WHERE c.name = ?""", (customer_name,)).fetchall()
    return str(rows)

@tool("Read policy")
def read_policy() -> str:
    """Read the shop's warranty and return policy for every product."""
    return (SHOP / "data" / "product_faq.txt").read_text(encoding="utf-8")


# Step 2 - Three specialists
clerk = Agent(role="Order Clerk", goal="Find the customer's orders and delivery dates",
              backstory="You report what the shop database says.", tools=[look_up_orders], llm="gpt-4o-mini")
policy = Agent(role="Policy Expert", goal="Say what the policy allows for a product",
               backstory="You quote the warranty and return rules exactly.", tools=[read_policy], llm="gpt-4o-mini")
writer = Agent(role="Reply Writer", goal="Write short, friendly replies to customers",
               backstory="You use only the facts you are given.", llm="gpt-4o-mini")

# Step 3 - The manager: it hands out the work and decides, but does no lookups itself
manager = Agent(role="Support Manager",
                goal="Decide what the shop should do for the customer, and send one reply",
                backstory="You ask the right specialist, check what they say, and decide.",
                llm="gpt-4o")

# Step 4 - One task with no agent: the manager decides who works on it
task = Task(description="Today is 4 December 2026. Asha Rao says her mouse stopped working and "
                        "wants her money back. Decide: refund, replacement under warranty, or nothing.",
            expected_output="The decision with one reason, then the reply to Asha signed 'The Shop Team'")

# Step 5 - A hierarchical crew
crew = Crew(agents=[clerk, policy, writer], tasks=[task],
            process=Process.hierarchical, manager_agent=manager, verbose=True)

print(crew.kickoff())
