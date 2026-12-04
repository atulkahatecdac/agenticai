"""11_4 - A ready-made MCP server for a web browser: Microsoft's Playwright server.

Its tools open pages, fill in forms and click - like a person would.
We log in to a public practice site twice: wrong password, then the right one.
(Needs Node.js: it runs with npx. A browser window opens.)
"""

import asyncio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

LOGIN_PAGE = "https://practice.expandtesting.com/login"


async def log_in(session, password):
    # 1. Open the page
    await session.call_tool("browser_navigate", {"url": LOGIN_PAGE})

    # 2. Fill in the form
    await session.call_tool("browser_fill_form", {"fields": [
        {"target": "#username", "name": "Username", "type": "textbox", "value": "practice"},
        {"target": "#password", "name": "Password", "type": "textbox", "value": password},
    ]})

    # 3. Click the Login button - the reply describes the page we land on
    result = await session.call_tool("browser_click", {"target": "#submit-login", "element": "Login button"})

    # 4. Did it work? A good login lands on the /secure page
    return "Page URL: https://practice.expandtesting.com/secure" in result.content[0].text


async def main():
    server = StdioServerParameters(command="npx", args=["-y", "@playwright/mcp@latest"])

    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()
            print("Wrong password -> logged in:", await log_in(session, "wrongpassword"))
            print("Right password -> logged in:", await log_in(session, "SuperSecretPassword!"))
            await session.call_tool("browser_close", {})


asyncio.run(main())
