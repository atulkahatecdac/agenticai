"""11_1 - A ready-made MCP server: the official SQLite server.

In 10_2 we wrote get_customer_orders ourselves. Here someone else has written
the server: we only start it, ask for its tools and use one on our shop.db.
(pip install mcp-server-sqlite; run 10_mcp/10_1_create_database.py first)
"""
import asyncio
from pathlib import Path
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

SHOP_DB = Path(__file__).parent.parent / "10_mcp" / "shop.db"


async def main():
    # Step 1 - Start the official server and point it at our database
    server = StdioServerParameters(command="mcp-server-sqlite", args=["--db-path", str(SHOP_DB)])

    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            # Step 2 - Ask which tools it offers
            tools = await session.list_tools()
            print("Tools:", [t.name for t in tools.tools])

            # Step 3 - Use one: what did Asha Rao order?
            result = await session.call_tool("read_query", {"query": """
                SELECT o.product, o.amount, o.order_date
                FROM customers c JOIN orders o ON c.id = o.customer_id
                WHERE c.name = 'Asha Rao'"""})
            print("\nAsha Rao's orders:", result.content[0].text)


asyncio.run(main())
