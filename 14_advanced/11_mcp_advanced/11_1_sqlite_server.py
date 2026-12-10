"""11_1 - A ready-made MCP server: the official SQLite server.

In 10_2 we wrote get_customer_orders ourselves. Here someone else has written
the server: we only start it. Its tools are generic (any SQL), so a client can
discover the tables on its own - but it can also change or delete data.
(pip install mcp-server-sqlite; run 10_mcp/10_1_create_database.py first)
"""
import asyncio
import shutil
from pathlib import Path
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

SHOP_DB = Path(__file__).parent.parent / "10_mcp" / "shop.db"

# We work on a copy, because step 5 deletes a row
COPY_DB = Path(__file__).parent / "reports" / "shop_copy.db"
COPY_DB.parent.mkdir(exist_ok=True)
shutil.copy(SHOP_DB, COPY_DB)


async def main():
    # Step 1 - Start the official server and point it at the copy
    server = StdioServerParameters(command="mcp-server-sqlite", args=["--db-path", str(COPY_DB)])

    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            # Step 2 - Ask which tools it offers (we wrote none of them)
            tools = await session.list_tools()
            print("Tools:", [t.name for t in tools.tools])

            # Step 3 - Discover the database: no one told us the table names
            result = await session.call_tool("list_tables", {})
            print("\nTables:", result.content[0].text)

            result = await session.call_tool("describe_table", {"table_name": "orders"})
            print("\nColumns of orders:", result.content[0].text)

            # Step 4 - Any SQL we like: what did Asha Rao order?
            asha_orders = """
                SELECT o.id, o.product, o.amount, o.order_date
                FROM customers c JOIN orders o ON c.id = o.customer_id
                WHERE c.name = 'Asha Rao'"""
            result = await session.call_tool("read_query", {"query": asha_orders})
            print("\nAsha Rao's orders:", result.content[0].text)

            # Step 5 - The danger: write_query lets the client delete data too
            result = await session.call_tool("write_query", {"query": """
                DELETE FROM orders WHERE customer_id =
                    (SELECT id FROM customers WHERE name = 'Asha Rao')"""})
            print("\nwrite_query DELETE:", result.content[0].text)

            result = await session.call_tool("read_query", {"query": asha_orders})
            print("Asha Rao's orders now:", result.content[0].text)
            print("\nAn LLM with these tools could do the same - that is why 10_7 had role scopes.")


asyncio.run(main())
