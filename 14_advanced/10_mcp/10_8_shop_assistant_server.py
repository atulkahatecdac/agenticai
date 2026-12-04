"""10_8 - One MCP server for our own shop data.

  get_customer_orders  -> SQL: our own database (shop.db, from 10_1)
  search_product_faq   -> RAG: the product FAQ in ChromaDB (as in 10_6)

We write MCP tools only for data nobody else has. For the web, the agent in
10_9 uses Tavily's own ready-made MCP server instead of a tool we write.
"""
import sqlite3
from pathlib import Path
import chromadb
from mcp.server import FastMCP

HERE = Path(__file__).parent
mcp = FastMCP("Shop Assistant", log_level="WARNING")   # no INFO line per request

# Index the FAQ once at start-up: one paragraph = one chunk
text = (HERE / "data" / "product_faq.txt").read_text(encoding="utf-8")
chunks = [c.strip() for c in text.split("\n\n") if c.strip()]
faq = chromadb.PersistentClient(path=str(HERE / "chroma_db")).get_or_create_collection("product_faq")
faq.upsert(ids=[f"faq-{i}" for i in range(len(chunks))], documents=chunks)


# Tool 1 - SQL: what did this customer buy, and when?
@mcp.tool()
def get_customer_orders(customer_name: str) -> list[dict]:
    """Get all orders placed by a customer, by full name: product, amount, status, order date."""
    with sqlite3.connect(HERE / "shop.db") as con:
        con.row_factory = sqlite3.Row
        rows = con.execute("""
            SELECT o.id, o.product, o.amount, o.status, o.order_date
            FROM customers c JOIN orders o ON c.id = o.customer_id
            WHERE c.name = ?
        """, (customer_name,)).fetchall()
    return [dict(r) for r in rows]


# Tool 2 - RAG: what does our policy say?
@mcp.tool()
def search_product_faq(question: str) -> list[str]:
    """Search our product FAQ (warranty, returns, refunds). Returns the 2 best passages."""
    return faq.query(query_texts=[question], n_results=2)["documents"][0]


if __name__ == "__main__":
    mcp.run()
