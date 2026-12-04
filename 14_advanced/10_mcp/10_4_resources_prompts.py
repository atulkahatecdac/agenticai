"""10_4 - The other two primitives: Resources (data to READ) and Prompts (templates to PICK)."""
import sqlite3
from pathlib import Path
from mcp.server import FastMCP

HERE = Path(__file__).parent
mcp = FastMCP("Shop Info")


@mcp.resource("shop://schema")
def schema() -> str:
    """Static resource: the database table definitions."""
    with sqlite3.connect(HERE / "shop.db") as con:
        return "\n".join(r[0] for r in con.execute("SELECT sql FROM sqlite_master"))


@mcp.resource("shop://faq")
def faq() -> str:
    """Static resource: the product FAQ document."""
    return (HERE / "data" / "product_faq.txt").read_text(encoding="utf-8")


@mcp.prompt()
def complaint_reply(customer_name: str, issue: str) -> str:
    """Draft a polite reply to a customer complaint."""
    return (f"Write a short, polite reply to {customer_name}, who says: '{issue}'. "
            "Check their orders and the FAQ before answering.")


if __name__ == "__main__":
    mcp.run()
