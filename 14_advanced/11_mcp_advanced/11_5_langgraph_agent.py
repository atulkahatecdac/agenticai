"""11_5 - A LangGraph agent that uses two ready-made MCP servers.

  sqlite     -> reads our shop.db
  filesystem -> may write only into reports/

We write no tools and no server: the agent gets all its tools from the servers.
We don't tell it the tables either: it finds them and writes its own SQL.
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

REQUEST = ("Using the shop database, find how much each customer (by name) has spent in total "
           "(highest first) and which orders are not delivered yet. "
           f"Write a short report with both to the file {REPORTS / 'shop_summary.md'}")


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
            print(f"\ncalled {call['name']}({str(call['args'])[:90]})")   # first 90 characters

            # Step 5 - The SQL is not in our code: the LLM wrote it
            if "query" in call["args"]:
                print("  SQL written by the LLM:")
                print("    " + call["args"]["query"].strip().replace("\n", "\n    "))

    print("\nThe file it wrote:\n" + (REPORTS / "shop_summary.md").read_text(encoding="utf-8"))


asyncio.run(main())
