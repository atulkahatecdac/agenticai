# Two MCP servers, one report - and no LLM at all.
#   1. the SQLite server stores some sales and answers two questions about them
#   2. the filesystem server writes the answers to reports/sales_report.md
# The two servers never talk to each other: this script connects them.

import asyncio
import os
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REPORTS = os.path.join(BASE_DIR, "reports")
os.makedirs(REPORTS, exist_ok=True)

# Sample sales: (region, category, amount)
SALES = [("North", "Furniture", 1200), ("North", "Technology", 3400), ("South", "Furniture", 800),
         ("South", "Office Supplies", 450), ("East", "Technology", 2900), ("East", "Office Supplies", 600),
         ("West", "Furniture", 1500), ("West", "Technology", 4100)]


async def main():
    # 1. SQLite server: store the sales, then ask two questions
    sqlite = StdioServerParameters(command="mcp-server-sqlite",
                                   args=["--db-path", os.path.join(BASE_DIR, "sales.db")])
    async with stdio_client(sqlite) as (read, write):
        async with ClientSession(read, write) as db:
            await db.initialize()
            await db.call_tool("write_query", {"query": "DROP TABLE IF EXISTS sales"})
            await db.call_tool("create_table", {"query": "CREATE TABLE sales (region TEXT, category TEXT, amount REAL)"})
            rows = ", ".join(f"('{r}', '{c}', {a})" for r, c, a in SALES)
            await db.call_tool("write_query", {"query": f"INSERT INTO sales VALUES {rows}"})

            by_region = await db.call_tool("read_query", {"query":
                "SELECT region, SUM(amount) AS total FROM sales GROUP BY region ORDER BY total DESC"})
            by_category = await db.call_tool("read_query", {"query":
                "SELECT category, SUM(amount) AS total FROM sales GROUP BY category ORDER BY total DESC"})

    report = ("# Sales Report\n\n## By region\n" + by_region.content[0].text +
              "\n\n## By category\n" + by_category.content[0].text + "\n")
    print(report)

    # 2. Filesystem server: write the report (it may only write inside reports/)
    files = StdioServerParameters(command="npx",
                                  args=["-y", "@modelcontextprotocol/server-filesystem", REPORTS])
    async with stdio_client(files) as (read, write):
        async with ClientSession(read, write) as fs:
            await fs.initialize()
            result = await fs.call_tool("write_file", {"path": "sales_report.md", "content": report})
            print(result.content[0].text)


asyncio.run(main())
