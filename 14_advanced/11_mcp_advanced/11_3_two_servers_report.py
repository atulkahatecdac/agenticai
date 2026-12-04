"""11_3 - Two ready-made servers, one report, and no LLM.

  SQLite server     -> reads every customer's orders from shop.db
  filesystem server -> writes them to reports/orders_report.md

The two servers never talk to each other: this script passes the data along.
"""
import ast
import asyncio
from pathlib import Path
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

HERE = Path(__file__).parent
SHOP_DB = HERE.parent / "10_mcp" / "shop.db"
REPORTS = HERE / "reports"
REPORTS.mkdir(exist_ok=True)


async def main():
    # Step 1 - SQLite server: get all orders
    sqlite = StdioServerParameters(command="mcp-server-sqlite", args=["--db-path", str(SHOP_DB)])
    async with stdio_client(sqlite) as (read, write):
        async with ClientSession(read, write) as db:
            await db.initialize()
            orders = await db.call_tool("read_query", {"query": """
                SELECT c.name, o.product, o.amount, o.status
                FROM customers c JOIN orders o ON c.id = o.customer_id
                ORDER BY c.name"""})

    # Step 2 - Our script turns the rows (sent as text) into a report
    report = "# Orders Report\n\n"
    for row in ast.literal_eval(orders.content[0].text):
        report += f"- {row['name']}: {row['product']}, Rs. {row['amount']:,.0f} ({row['status']})\n"
    print(report)

    # Step 3 - Filesystem server: save the report (allowed only inside reports/)
    files = StdioServerParameters(command="npx",
                                  args=["-y", "@modelcontextprotocol/server-filesystem", str(REPORTS)])
    async with stdio_client(files) as (read, write):
        async with ClientSession(read, write) as fs:
            await fs.initialize()
            result = await fs.call_tool("write_file", {"path": str(REPORTS / "orders_report.md"),
                                                       "content": report})
            print(result.content[0].text)


asyncio.run(main())
