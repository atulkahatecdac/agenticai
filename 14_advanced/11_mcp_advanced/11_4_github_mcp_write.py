# GitHub's official MCP server, with write access - on a throwaway repo only.
# Needs in .env: GITHUB_WRITE_TOKEN (only the sandbox repo; Contents + Issues: read and write),
# GITHUB_DEMO_OWNER and GITHUB_DEMO_REPO. Docker Desktop must be running.

import asyncio
import os
from datetime import datetime
from dotenv import load_dotenv
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

load_dotenv(override=True)

OWNER = os.environ["GITHUB_DEMO_OWNER"]
REPO = os.environ["GITHUB_DEMO_REPO"]


async def main():
    # 1. Start the server in Docker - no --read-only this time
    server = StdioServerParameters(
        command="docker",
        args=["run", "-i", "--rm", "-e", "GITHUB_PERSONAL_ACCESS_TOKEN",
              "ghcr.io/github/github-mcp-server", "stdio", "--toolsets=repos,issues"],
        env={**os.environ, "GITHUB_PERSONAL_ACCESS_TOKEN": os.environ["GITHUB_WRITE_TOKEN"]},
    )
    now = datetime.now().strftime("%Y-%m-%d %H:%M")

    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            # 2. Add a file to the repo
            result = await session.call_tool("create_or_update_file", {
                "owner": OWNER, "repo": REPO, "branch": "main",
                "path": f"demo_notes/note_{datetime.now():%Y%m%d_%H%M%S}.md",
                "content": f"# MCP demo note\n\nWritten through the GitHub MCP server at {now}.\n",
                "message": "Add a note from the MCP demo",
            })
            print("File:", result.content[0].text[:200])

            # 3. Open an issue
            result = await session.call_tool("issue_write", {
                "method": "create", "owner": OWNER, "repo": REPO,
                "title": f"MCP demo issue - {now}",
                "body": "Opened by 11_4_github_mcp_write.py.",
            })
            print("\nIssue:", result.content[0].text[:200])


asyncio.run(main())
