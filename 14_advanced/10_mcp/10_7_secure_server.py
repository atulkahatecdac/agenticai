"""10_7 - Permission checks and input validation.

Three layers of protection:
  1. Type validation   - free from the SDK (order_id must be int, status must be one of 3 values)
  2. Input validation  - our own rules (empty, too long, bad characters)
  3. Permission scopes - each role may only use certain tools

DEMO ONLY: the role comes from SHOP_ROLE. In production it must come from an
authenticated identity (e.g. an OAuth token on an HTTP server), never a user setting.
"""
import os
import re
import sqlite3
from pathlib import Path
from typing import Literal
from mcp.server import FastMCP
from mcp.server.fastmcp.exceptions import ToolError

DB = Path(__file__).parent / "shop.db"
mcp = FastMCP("Shop Orders (secured)")

SCOPES = {
    "viewer": {"orders:summary"},
    "staff":  {"orders:summary", "orders:read"},
    "admin":  {"orders:summary", "orders:read", "orders:write"},
}
ROLE = os.getenv("SHOP_ROLE", "viewer")


def require(scope: str):
    if scope not in SCOPES.get(ROLE, set()):
        raise ToolError(f"Permission denied: role '{ROLE}' lacks scope '{scope}'.")


def clean_name(name: str) -> str:
    name = name.strip()
    if not name:
        raise ToolError("Customer name cannot be empty.")
    if len(name) > 80:
        raise ToolError("Customer name is too long (max 80 characters).")
    if not re.fullmatch(r"[A-Za-z .'-]+", name):
        raise ToolError("Customer name contains invalid characters.")
    return name


@mcp.tool()
def get_order_summary() -> dict:
    """Total number of orders and revenue. Any role."""
    require("orders:summary")
    with sqlite3.connect(DB) as con:
        count, revenue = con.execute("SELECT COUNT(*), SUM(amount) FROM orders").fetchone()
    return {"orders": count, "revenue": revenue}


@mcp.tool()
def get_customer_orders(customer_name: str) -> list[dict]:
    """Get all orders placed by a customer. Staff or admin."""
    require("orders:read")
    name = clean_name(customer_name)
    with sqlite3.connect(DB) as con:
        con.row_factory = sqlite3.Row
        rows = con.execute("""
            SELECT o.id, o.product, o.amount, o.status, o.order_date
            FROM customers c JOIN orders o ON c.id = o.customer_id
            WHERE c.name = ?
        """, (name,)).fetchall()
    return [dict(r) for r in rows]


@mcp.tool()
def update_order_status(order_id: int, status: Literal["Shipped", "Delivered", "Cancelled"]) -> str:
    """Change an order's status. Admin only."""
    require("orders:write")
    with sqlite3.connect(DB) as con:
        cur = con.execute("UPDATE orders SET status = ? WHERE id = ?", (status, order_id))
    if cur.rowcount == 0:
        raise ToolError(f"Order {order_id} not found.")
    return f"Order {order_id} is now {status}."


if __name__ == "__main__":
    mcp.run()
