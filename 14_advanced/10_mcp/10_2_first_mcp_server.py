"""10_2 - Scaffold our first MCP server: one tool over SQLite."""
import sqlite3
from pathlib import Path
from mcp.server import FastMCP

DB = Path(__file__).parent / "shop.db"   # absolute path: hosts start us from any folder
mcp = FastMCP("Shop Orders")


@mcp.tool()
def get_customer_orders(customer_name: str) -> list[dict]:
    """Get all orders placed by a customer, by full name."""
    with sqlite3.connect(DB) as con:
        con.row_factory = sqlite3.Row
        rows = con.execute("""
            SELECT o.id, o.product, o.amount, o.status, o.order_date
            FROM customers c JOIN orders o ON c.id = o.customer_id
            WHERE c.name = ?
        """, (customer_name,)).fetchall()      # ? = safe from SQL injection
    return [dict(r) for r in rows]


if __name__ == "__main__":
    mcp.run()                                  # stdio (default)
    # mcp.run(transport="streamable-http")     # HTTP: http://localhost:8000/mcp
