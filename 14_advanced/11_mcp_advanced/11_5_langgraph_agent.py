"""11_5 - A LangGraph agent that uses two ready-made MCP servers.

  sqlite     -> reads our shop.db
  filesystem -> may write only into reports/

We write no tools and no server: the agent gets all its tools from the servers.
"""
import asyncio
from pathlib import Path
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.prebuilt import create_react_agent
from langchain_mcp_adapters.client import MultiServerMCPClient

load_dotenv(override=True)

HERE = Path(__file__).parent
SHOP_DB = HERE.parent / "10_mcp" / "shop.db"
REPORTS = HERE / "reports"
REPORTS.mkdir(exist_ok=True)

REQUEST = ("Look up Asha Rao's orders in the shop database, then write a short summary "
           f"of them to the file {REPORTS / 'asha_orders.md'}")


async def main():
    # Step 1 - The two servers the agent may use
    client = MultiServerMCPClient({
        "sqlite": {"transport": "stdio", "command": "mcp-server-sqlite",
                   "args": ["--db-path", str(SHOP_DB)]},
        "filesystem": {"transport": "stdio", "command": "npx",
                       "args": ["-y", "@modelcontextprotocol/server-filesystem", str(REPORTS)]},
    })

    # Step 2 - Collect their tools; they become normal LangChain tools
    tools = await client.get_tools()
    print(f"{len(tools)} tools, e.g.", [t.name for t in tools][:8])

    # Step 3 - A ready-made LangGraph agent with those tools
    agent = create_react_agent(ChatOpenAI(model="gpt-4o-mini", temperature=0), tools)

    # Step 4 - Run it and show which tools it called
    result = await agent.ainvoke({"messages": [("user", REQUEST)]})
    for message in result["messages"]:
        for call in getattr(message, "tool_calls", []):
            print(f"  called {call['name']}({str(call['args'])[:90]})")   # first 90 characters

    print("\nThe file it wrote:\n" + (REPORTS / "asha_orders.md").read_text(encoding="utf-8"))


asyncio.run(main())
