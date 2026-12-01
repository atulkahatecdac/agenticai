# A database through a ready-made MCP server - no server code to write.
# The official SQLite server (pip install mcp-server-sqlite) offers SQL tools.
# This client asks which tools exist, then uses them on a small books table.

import asyncio
import os
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "books.db")


async def main():
    # 1. Start the official server, pointed at one database file
    server = StdioServerParameters(command="mcp-server-sqlite", args=["--db-path", DB_PATH])

    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            # 2. Ask what it can do
            tools = await session.list_tools()
            print("Tools:", [t.name for t in tools.tools])

            # 3. Create a table and add three books
            await session.call_tool("create_table", {"query":
                "CREATE TABLE IF NOT EXISTS books (title TEXT, author TEXT, year INTEGER)"})
            await session.call_tool("write_query", {"query": "DELETE FROM books"})
            await session.call_tool("write_query", {"query":
                "INSERT INTO books VALUES ('Clean Code', 'Robert C. Martin', 2008), "
                "('The Pragmatic Programmer', 'Hunt and Thomas', 1999), "
                "('Designing Data-Intensive Applications', 'Martin Kleppmann', 2017)"})

            # 4. Read them back
            result = await session.call_tool("read_query", {"query": "SELECT * FROM books ORDER BY year"})
            print("\nBooks:", result.content[0].text)


asyncio.run(main())
