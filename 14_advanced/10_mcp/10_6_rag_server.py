"""10_6 - RAG as an MCP tool: search the product FAQ with ChromaDB."""
from pathlib import Path
import chromadb
from mcp.server import FastMCP

HERE = Path(__file__).parent
mcp = FastMCP("Shop FAQ")

# Index the FAQ: one paragraph = one chunk. upsert = safe to re-run after edits.
text = (HERE / "data" / "product_faq.txt").read_text(encoding="utf-8")
chunks = [c.strip() for c in text.split("\n\n") if c.strip()]
faq = chromadb.PersistentClient(path=str(HERE / "chroma_db")).get_or_create_collection("product_faq")
faq.upsert(ids=[f"faq-{i}" for i in range(len(chunks))], documents=chunks)


@mcp.tool()
def search_product_faq(question: str) -> list[str]:
    """Search the product FAQ (warranty, returns, refunds). Returns the 2 best passages."""
    return faq.query(query_texts=[question], n_results=2)["documents"][0]


if __name__ == "__main__":
    mcp.run()
