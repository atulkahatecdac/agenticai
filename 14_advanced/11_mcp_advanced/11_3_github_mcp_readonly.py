# GitHub's official MCP server, read-only (runs in Docker; Docker Desktop must be running).
# Needs GITHUB_READONLY_TOKEN in .env: a fine-grained token with "Public repositories (read-only)".
# The --read-only flag means the server refuses every write tool.

import asyncio
import os
from dotenv import load_dotenv
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

load_dotenv(override=True)


async def main():
    # 1. Start the server in Docker, passing the token in
    server = StdioServerParameters(
        command="docker",
        args=["run", "-i", "--rm", "-e", "GITHUB_PERSONAL_ACCESS_TOKEN",
              "ghcr.io/github/github-mcp-server", "stdio", "--read-only", "--toolsets=repos,issues"],
        env={**os.environ, "GITHUB_PERSONAL_ACCESS_TOKEN": os.environ["GITHUB_READONLY_TOKEN"]},
    )

    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            # 2. Ask what it can do (only read tools are listed)
            tools = await session.list_tools()
            print(f"{len(tools.tools)} read-only tools, e.g.", [t.name for t in tools.tools][:6])

            # 3. Read a file from a public repo
            result = await session.call_tool("get_file_contents",
                                             {"owner": "octocat", "repo": "Hello-World", "path": "README"})
            print("\nREADME of octocat/Hello-World:", result.content[1].resource.text)  # the file is the 2nd item

            # 4. Search public repositories
            result = await session.call_tool("search_repositories", {"query": "langgraph tutorial", "perPage": 3})
            print("\nSearch results (start):", result.content[0].text[:300])


asyncio.run(main())
