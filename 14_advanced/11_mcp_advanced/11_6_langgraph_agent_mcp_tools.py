# Giving MCP tools to a LangGraph agent.
# One client starts two MCP servers (crypto prices, currency exchange) and turns
# all their tools into normal LangChain tools. The agent then chains them:
# ethereum in USD -> USD to INR.
# Needs OPENAI_API_KEY and EXCHANGE_RATE_API_KEY in .env.

import asyncio
import os
import sys
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.prebuilt import create_react_agent
from langchain_mcp_adapters.client import MultiServerMCPClient

load_dotenv(override=True)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# 1. Two MCP servers, each started as its own Python process
client = MultiServerMCPClient({
    "crypto": {"transport": "stdio", "command": sys.executable,
               "args": [os.path.join(BASE_DIR, "crypto_mcp_server.py")]},
    "forex": {"transport": "stdio", "command": sys.executable,
              "args": [os.path.join(BASE_DIR, "forex_mcp_server.py")]},
})


async def main():
    # 2. Get every tool from both servers, as LangChain tools
    tools = await client.get_tools()
    print("Tools:", [t.name for t in tools])

    # 3. A ready-made LangGraph agent that uses them
    agent = create_react_agent(model=ChatOpenAI(model="gpt-4o-mini", temperature=0), tools=tools)

    # 4. A question that needs both servers
    question = "What is the current price of ethereum in USD, and how much is that in INR?"
    result = await agent.ainvoke({"messages": [{"role": "user", "content": question}]})

    # 5. Show the tool calls, then the answer
    for message in result["messages"]:
        for call in getattr(message, "tool_calls", []):
            print(f"  called {call['name']}({call['args']})")
    print("\nAnswer:", result["messages"][-1].content)


asyncio.run(main())
