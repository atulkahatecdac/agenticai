"""10_9 - A very simple AI agent that uses two MCP servers.

  shop   -> our own server from 10_8 (SQL + RAG), started locally over stdio
  tavily -> Tavily's ready-made web-search server, reached over HTTP

The agent has no tools of its own. It asks both servers for their tools and
lets the LLM pick. (OpenAI Agents SDK: pip install openai-agents)
"""
import asyncio
import os
import sys
from datetime import date
from pathlib import Path
from dotenv import load_dotenv
from agents import Agent, Runner
from agents.mcp import MCPServerStdio, MCPServerStreamableHttp

load_dotenv(override=True)

SERVER = Path(__file__).parent / "10_8_shop_assistant_server.py"
QUESTION = ("I am Asha Rao. My mouse stopped working. Is it still under warranty, "
            "can I still return it, and which mouse would you suggest instead?")


async def main():
    # Server 1 - ours: start 10_8 as a subprocess and talk over stdio
    shop = MCPServerStdio(
        name="shop",
        params={"command": sys.executable, "args": [str(SERVER)]},
        client_session_timeout_seconds=60,   # first FAQ search loads the embedding model
    )
    # Server 2 - someone else's: Tavily runs it, we just connect over HTTP
    tavily = MCPServerStreamableHttp(
        name="tavily",
        params={"url": f"https://mcp.tavily.com/mcp/?tavilyApiKey={os.environ['TAVILY_API_KEY']}"},
        client_session_timeout_seconds=60,
    )

    async with shop, tavily:
        # Which tools does each server offer? The descriptions are all the LLM
        # gets to decide which tool to use (it never sees the name "tavily")
        for server in (shop, tavily):
            print(f"\nTools on '{server.name}':")
            for t in await server.list_tools():
                print(f"  {t.name}: {t.description.split('.')[0].strip()}")
        print()

        # The agent: instructions + the MCP servers instead of a tools list
        agent = Agent(
            name="Shop Assistant",
            model="gpt-4o-mini",
            instructions=(f"You help customers of our shop. Today is {date.today()}. "
                          "Use orders from the database, policies from the FAQ, "
                          "and web search only for things the shop does not know. Be brief."),
            mcp_servers=[shop, tavily],
        )

        # Run the agent and show which tools it called
        result = await Runner.run(agent, QUESTION)
        for item in result.new_items:
            if item.type == "tool_call_item":
                print(f"  called {item.raw_item.name}({item.raw_item.arguments})")

        print("\nQuestion:", QUESTION)
        print("\nAnswer:", result.final_output)


asyncio.run(main())
