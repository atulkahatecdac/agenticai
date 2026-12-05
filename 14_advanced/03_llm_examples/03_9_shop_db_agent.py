from agents import Agent, Runner, function_tool
import sqlite3
from dotenv import load_dotenv
import os

# The shop database from module 10: run ../10_mcp/10_1_create_database.py once first.
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "..", "10_mcp", "shop.db")
MAX_ROWS = 50

load_dotenv(override=True)


# A good tool description covers four things (see the deck slide
# "Writing Good Tool Descriptions"):
#   1. what the tool does and what it returns
#   2. the input format, with example queries
#   3. edge cases: no rows, bad input, too many rows
#   4. the neighbour tool to use instead, and when
@function_tool
def run_sql(query: str) -> str:
    """Run one read-only SQLite SELECT on the shop database and return
    the rows as text, one row per line. Tables:
      customers(id, name)
      orders(id, customer_id, product, amount, status, order_date)

    Input: a single SELECT statement, e.g.
      SELECT product, SUM(amount) FROM orders GROUP BY product
      SELECT * FROM orders WHERE order_date LIKE '2026-11%'

    Returns "No rows" when nothing matches and "Error: ..."
    for invalid SQL. Fix the query and retry. Output stops at
    50 rows, so use LIMIT or aggregate.

    For one order's details, use get_order(order_id) instead.
    """
    conn = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)    # read-only, for real
    try:
        rows = conn.execute(query).fetchall()
    except sqlite3.Error as e:
        # Return the error as text so the model can fix its query and retry.
        return f"Error: {e}"
    finally:
        conn.close()

    if not rows:
        return "No rows"
    lines = [str(row) for row in rows[:MAX_ROWS]]
    if len(rows) > MAX_ROWS:
        lines.append(f"... {len(rows) - MAX_ROWS} more rows not shown")
    return "\n".join(lines)


@function_tool
def get_order(order_id: int) -> str:
    """Return one order's details, e.g. order 102: customer, product,
    amount, status and order date.

    Returns "Unknown order: ..." if there is no order with that number.

    For anything else (totals, several orders, dates, rankings),
    use run_sql instead.
    """
    conn = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    try:
        row = conn.execute(
            "SELECT c.name, o.product, o.amount, o.status, o.order_date "
            "FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.id = ?",
            (order_id,),
        ).fetchone()
    finally:
        conn.close()

    if row is None:
        return f"Unknown order: {order_id}"
    return f"Order {order_id}: {row[0]}, {row[1]}, Rs {row[2]:.0f}, {row[3]}, ordered {row[4]}"


agent = Agent(
    name="Shop Assistant",
    model="gpt-4o-mini",
    instructions="""
    You help the shop's support desk answer questions about customers and orders.
    Use the tools whenever database information is needed.
    """,
    tools=[run_sql, get_order],
)

result = Runner.run_sync(
    agent,
    #"What is the status of order 103?"   # -> get_order
    "Which customers have spent more than Rs 20,000 in total?"  # -> run_sql
)

print(result.final_output)
