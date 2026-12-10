"""11_7 - Call the 11_6 server over HTTP with different tokens.

  no token / wrong token -> 401: the server does not know who you are
  Asha's token           -> her own orders only
  staff token            -> anyone's orders
Start 11_6 first, in another terminal.
"""
import asyncio
import httpx
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client

URL = "http://localhost:8000/mcp"


# Step 1 - Call get_customer_orders with a token, the MCP way
async def ask(token, customer_name):
    headers = {"Authorization": f"Bearer {token}"}
    async with httpx.AsyncClient(headers=headers) as http:
        async with streamable_http_client(URL, http_client=http) as (read, write, _):
            async with ClientSession(read, write) as session:
                await session.initialize()
                result = await session.call_tool("get_customer_orders", {"customer_name": customer_name})
                if result.isError:
                    return "REFUSED - " + result.content[0].text
                return result.structuredContent["result"]


async def main():
    # Step 2 - No token, then a wrong one: 401 (Unauthorized) before any tool runs
    reply = httpx.post(URL, json={})
    print("1. No token             ->", reply.status_code, reply.json()["error"])
    reply = httpx.post(URL, headers={"Authorization": "Bearer guess-123"}, json={})
    print("2. Wrong token          ->", reply.status_code, reply.json()["error"])

    # Step 3 - Asha's token: her own orders work, someone else's are refused
    print("3. Asha asks for Asha   ->", await ask("asha-token", "Asha Rao"))
    print("4. Asha asks for Rahul  ->", await ask("asha-token", "Rahul Sharma"))

    # Step 4 - The staff token may see anyone's orders
    print("5. Staff asks for Rahul ->", await ask("staff-token", "Rahul Sharma"))


asyncio.run(main())
