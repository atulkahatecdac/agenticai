"""10_5 - Expose a LIVE data API as an MCP resource endpoint.

shop://stats         -> live data from our database
products://{id}      -> live data from the Fake Store REST API (resource template)
"""
import sqlite3
from pathlib import Path
import httpx                                    # installed with the mcp package
from mcp.server import FastMCP

DB = Path(__file__).parent / "shop.db"
mcp = FastMCP("Shop Live Data")


@mcp.resource("shop://stats")
def stats() -> dict:
    """Live order totals, re-read from the database on every request."""
    with sqlite3.connect(DB) as con:
        count, revenue = con.execute("SELECT COUNT(*), SUM(amount) FROM orders").fetchone()
    return {"orders": count, "revenue": revenue}


@mcp.resource("products://{product_id}")
def product(product_id: int) -> dict:
    """Live product details from the Fake Store API (IDs 1-20)."""
    r = httpx.get(f"https://fakestoreapi.com/products/{product_id}", timeout=10)
    r.raise_for_status()
    p = r.json()
    return {"title": p["title"], "price": p["price"], "category": p["category"]}


if __name__ == "__main__":
    mcp.run()
