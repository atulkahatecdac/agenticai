"""11_7 - Call the 11_6 server over HTTP: first with a wrong token, then the right one.

Start 11_6 first, in another terminal.
"""
import asyncio
import httpx
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client

URL = "http://localhost:8000/mcp"


async def main():
    # Step 1 - Wrong token: the server says 401 (Unauthorized) before any tool runs
    reply = httpx.post(URL, headers={"Authorization": "Bearer guess-123"}, json={})
    print("Wrong token ->", reply.status_code, reply.json())

    # Step 2 - Right token: every request we send carries it, and the tool runs
    headers = {"Authorization": "Bearer shop-demo-token"}
    async with httpx.AsyncClient(headers=headers) as http:
        async with streamable_http_client(URL, http_client=http) as (read, write, _):
            async with ClientSession(read, write) as session:
                await session.initialize()
                result = await session.call_tool("get_customer_orders", {"customer_name": "Asha Rao"})
                print("Right token ->", result.structuredContent["result"])


asyncio.run(main())
