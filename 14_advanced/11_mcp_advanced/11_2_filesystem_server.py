"""11_2 - A ready-made MCP server for files: the official filesystem server.

We give it ONE folder, reports/. It can read and write inside that folder,
and it refuses everything outside it. (Needs Node.js: it runs with npx.)
"""
import asyncio
from pathlib import Path
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

HERE = Path(__file__).parent
REPORTS = HERE / "reports"
REPORTS.mkdir(exist_ok=True)


async def main():
    # Step 1 - Start the server and allow only the reports/ folder
    server = StdioServerParameters(command="npx",
                                   args=["-y", "@modelcontextprotocol/server-filesystem", str(REPORTS)])

    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            # Step 2 - Ask which tools it offers
            tools = await session.list_tools()
            print("Tools:", [t.name for t in tools.tools])

            # Step 3 - Write a file inside reports/, then read it back
            await session.call_tool("write_file", {"path": str(REPORTS / "hello.md"),
                                                   "content": "# Hello from MCP\n"})
            result = await session.call_tool("read_text_file", {"path": str(REPORTS / "hello.md")})
            print("\nInside reports/:", result.content[0].text)

            # Step 4 - Try to read a file outside reports/ - it is refused
            result = await session.call_tool("read_text_file", {"path": str(HERE / "11_1_sqlite_server.py")})
            print("Outside reports/:", result.content[0].text)


asyncio.run(main())
