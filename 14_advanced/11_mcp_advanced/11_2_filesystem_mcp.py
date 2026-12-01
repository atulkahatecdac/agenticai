# Files through the official filesystem MCP server (needs Node.js for npx).
# The server is told one allowed folder, fs_sandbox/. It can work inside it -
# and refuses anything outside it.

import asyncio
import os
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SANDBOX = os.path.join(BASE_DIR, "fs_sandbox")
os.makedirs(SANDBOX, exist_ok=True)


async def main():
    # 1. Start the server with one allowed folder
    server = StdioServerParameters(command="npx",
                                   args=["-y", "@modelcontextprotocol/server-filesystem", SANDBOX])

    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            # 2. Ask what it can do
            tools = await session.list_tools()
            print("Tools:", [t.name for t in tools.tools])

            # 3. Write a file inside the sandbox, then read it back
            await session.call_tool("create_directory", {"path": "notes"})
            await session.call_tool("write_file", {"path": "notes/todo.txt",
                                                   "content": "1. Buy milk\n2. Finish MCP demo\n"})
            result = await session.call_tool("read_text_file", {"path": "notes/todo.txt"})
            print("\nInside the sandbox:\n" + result.content[0].text)

            # 4. Try to read a file OUTSIDE the sandbox - it is refused
            outside = os.path.join(BASE_DIR, "11_1_sqlite_mcp.py")
            result = await session.call_tool("read_text_file", {"path": outside})
            print("Outside the sandbox:", result.content[0].text)


asyncio.run(main())
