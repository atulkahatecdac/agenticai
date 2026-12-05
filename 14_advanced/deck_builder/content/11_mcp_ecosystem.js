// Ported from the hand-edited deck (2026-12-04): the .pptx is the final word, layouts here are close, not exact.
// DEMO lines are written as on the deck (the command to run, from inside 11_mcp_advanced/).
const intro = (text) => ({ type: "text", size: 13, text });
const note = (items, size = 11.5) => ({ type: "callout", style: "note", size, text: items.map((t) => "•  " + t).join("\n") });
const code = (c, size = 8.5, caption) => ({ type: "code", size, code: c, caption });

module.exports = {
  section: "Module 11 – MCP Ecosystem Integrations",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 11",
      title: "MCP Ecosystem Integrations",
      subtitle: "Use MCP servers that others have written - and put your own server on the network",
      goals: [
        { icon: "FaCubes", title: "Know where servers come from", text: "the MCP team, companies, the community, you" },
        { icon: "FaDatabase", title: "Use ready-made servers", text: "a database, files, a web browser" },
        { icon: "FaDiagramProject", title: "Give ready-made tools to an agent", text: "two servers, one LangGraph agent, no tool code" },
        { icon: "FaServer", title: "Put a server on the network", text: "HTTP, protected by a token" },
      ],
      agenda: [
        "Where MCP servers come from",
        "A database server: SQLite",
        "A files server: one allowed folder",
        "Two servers, one report",
        "A browser server: Playwright",
        "An agent with ready-made tools",
        "Our server on the network",
        "Calling it with a token",
      ],
    },
    {
      title: "Where MCP Servers Come From",
      demo: "Concept",
      blocks: [
        intro("Before you write a server, check whether one already exists\nMost popular tools and services already have one"),
        { type: "table", size: 11, widths: [1.5, 2.9, 2], headColor: "orange", head: ["Who writes it", "Examples", "In this course"], rows: [
          ["The MCP team", "Filesystem, Fetch, SQLite", "11_1, 11_2, 11_3, 10_3"],
          ["Product companies", "Playwright (Microsoft), GitHub, Tavily", "11_4, 10_9"],
          ["The community", "Slack, Notion, PostgreSQL and many more", "-"],
          ["You", "Our shop server", "10_8, 11_6"],
        ], firstBold: false },
        note([
          "Find them: github.com/modelcontextprotocol/servers",
          "A server is code that runs on your machine: read it before you trust it",
          "Write your own server only for data nobody else has, like our shop",
        ]),
      ],
    },
    {
      title: "A Database Server: SQLite",
      demo: "python 11_1_sqlite_server.py",
      blocks: [
        intro("In 10_2 we wrote get_customer_orders ourselves\nHere the server is ready-made: pip install mcp-server-sqlite, start it, use it"),
        code(
`# Start the official server on our shop database (from 10_1)
server = StdioServerParameters(command="mcp-server-sqlite", args=["--db-path", str(SHOP_DB)])

# Ask which tools it offers, then use one
tools = await session.list_tools()
result = await session.call_tool("read_query", {"query": "SELECT ... WHERE c.name = 'Asha Rao'"})`),
        note([
          "Tools: read_query, write_query, create_table, list_tables, describe_table, append_insight",
          "Asha Rao's orders: [{'product': 'Laptop', 'amount': 65000.0, ...}, {'product': 'Mouse', 'amount': 799.0, ...}]",
          "We wrote no server code - only the SQL query",
        ]),
      ],
    },
    {
      title: "A Files Server: One Allowed Folder",
      demo: "python 11_2_filesystem_server.py",
      blocks: [
        intro("The official filesystem server works only inside the folder we give it: reports/\nIt runs with npx, so it needs Node.js"),
        code(
`# Start the server and allow only the reports/ folder
server = StdioServerParameters(command="npx",
           args=["-y", "@modelcontextprotocol/server-filesystem", str(REPORTS)])

await session.call_tool("write_file", {"path": ".../reports/hello.md", "content": "# Hello from MCP"})
await session.call_tool("read_text_file", {"path": ".../11_1_sqlite_server.py"})    # outside!`),
        note([
          "16 tools, e.g. read_text_file, write_file, edit_file, list_directory, search_files",
          "Inside reports/: # Hello from MCP",
          "Outside reports/: Access denied - path outside allowed directories",
          "Give a server only the folder it needs",
        ]),
      ],
    },
    {
      title: "Two Servers, One Report",
      demo: "python 11_3_two_servers_report.py",
      blocks: [
        intro("No LLM here: our script reads from one server and writes with the other\nThe two servers never talk to each other"),
        { type: "chain", size: 10.5, items: ["🗄️ shop.db", "🗄️ SQLite server", "📝 Our script", "📁 Filesystem server", "📄 Report"] },
        code(
`# Orders Report

- Asha Rao: Laptop, Rs. 65,000 (Delivered)
- Asha Rao: Mouse, Rs. 799 (Delivered)
- Neha Patil: Keyboard, Rs. 2,499 (Delivered)
- Rahul Sharma: Mobile, Rs. 24,999 (Shipped)`, 8.5, "reports/orders_report.md"),
        note([
          "MCP is not only for agents: a plain script can use servers too",
          "Each server does one job; the script joins them",
        ]),
      ],
    },
    {
      title: "A Browser Server: Playwright",
      demo: "python 11_4_playwright_login.py",
      blocks: [
        intro("Microsoft's Playwright server turns a web browser into tools: open a page, fill in a form, click\nUseful for websites that have no API"),
        code(
`server = StdioServerParameters(command="npx", args=["-y", "@playwright/mcp@latest"])

await session.call_tool("browser_navigate", {"url": LOGIN_PAGE})
await session.call_tool("browser_fill_form", {"fields": [...username..., ...password...]})
result = await session.call_tool("browser_click", {"target": "#submit-login", ...})`),
        note([
          "A browser window opens: you can watch it type and click",
          "Wrong password -> logged in: False",
          "Right password -> logged in: True",
          "Needs Node.js (it runs with npx)",
        ]),
      ],
    },
    {
      title: "An Agent With Ready-Made Tools",
      demo: "python 11_5_langgraph_agent.py",
      blocks: [
        { type: "chain", size: 10, items: ["🤖 LangGraph agent", "🔌 MultiServerMCPClient", "🗄️ SQLite server", "🗄️ shop.db"] },
        { type: "chain", size: 10, items: ["🤖 LangGraph agent", "🔌 MultiServerMCPClient", "📁 Filesystem server", "📁 reports/"], gapBefore: 0.08 },
        { type: "text", size: 11.5, text: "**Request:** Look up Asha Rao's orders in the shop database, then write a short summary to reports/asha_orders.md" },
        code(
`22 tools from the two servers -> normal LangChain tools
called read_query(SELECT * FROM orders WHERE customer_name = 'Asha Rao')  <- wrong guess
called list_tables()
called describe_table(orders)                                             <- learns the layout
called read_query(SELECT * FROM customers WHERE name = 'Asha Rao')
called read_query(SELECT * FROM orders WHERE customer_id = 1)
called write_file(.../reports/asha_orders.md)`, 8, "Our run (it can differ a little)"),
        note([
          "We wrote no tools: the agent got all of them from the two servers",
          "10_9 used the OpenAI Agents SDK, this is LangGraph: MCP tools work in any framework",
        ], 11),
      ],
    },
    {
      title: "Our Server on the Network",
      demo: "python 11_6_http_server_with_token.py      (leave it running)",
      blocks: [
        intro("So far every server ran on our own machine (stdio)\nIn production it runs somewhere else and is reached over HTTP, so it must check who is calling"),
        code(
`class CheckToken(TokenVerifier):
    async def verify_token(self, token):
        if token == TOKEN:
            return AccessToken(token=token, client_id="shop-client", scopes=[])
        return None                                   # -> 401 Unauthorized

mcp = FastMCP("Shop Orders", token_verifier=CheckToken(), auth=AuthSettings(...),
              stateless_http=True)
mcp.run(transport="streamable-http")                  # http://localhost:8000/mcp`),
        note([
          "Every request must carry the header  Authorization: Bearer <token>",
          "The SDK checks it before any tool runs; the tool itself is the same as 10_2",
          "The demo token is in the code. In production a login server hands out tokens (OAuth2, e.g. Scalekit)",
        ]),
      ],
    },
    {
      title: "Calling It With a Token",
      demo: "python 11_7_http_client.py      (with 11_6 running)",
      blocks: [
        intro("Wrong token first, then the right one"),
        code(
`reply = httpx.post(URL, headers={"Authorization": "Bearer guess-123"}, json={})

headers = {"Authorization": "Bearer shop-demo-token"}
async with httpx.AsyncClient(headers=headers) as http:
    async with streamable_http_client(URL, http_client=http) as (read, write, _):
        ...  session.call_tool("get_customer_orders", {"customer_name": "Asha Rao"})`, 8),
        note([
          "Wrong token -> 401 {'error': 'invalid_token', 'error_description': 'Authentication required'}",
          "Right token -> [{'id': 101, 'product': 'Laptop', ...}, {'id': 102, 'product': 'Mouse', ...}]",
        ], 11),
        { type: "table", size: 10.5, widths: [1.2, 4.2], headColor: "orange", head: ["Before going live", "How"], rows: [
          ["Package it", "One Docker image per server (module 18)"],
          ["Many users", "Several copies behind a load balancer (stateless_http makes this easy)"],
          ["Real logins", "Tokens from a login server (OAuth2), not one shared token"],
          ["Logs", "Record every tool call: who, what, when"],
        ], firstBold: false },
      ],
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Ready-Made Servers on library.db",
      demo: "11_mcp_advanced/11_8_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. The official SQLite server: find today's overdue loans.", "2. Write reports/overdue_2026-12-05.md with the filesystem server.", "3. Let a LangGraph agent do the same; compare the files.", "4. What changes to serve 10_10 over HTTP with a token?"],
      exampleTitle: "To get started",
      trace:
`cd 14_advanced/library_case
python create_library_db.py      # once

Members:  Emma Clarke, Daniel Brooks,
          Aiko Tanaka, Leo Clarke (child)
Today:    5 Dec 2026
Emma:     Pride and Prejudice, due 24 Nov - overdue
Rules:    library_rules.txt
FAQ:      library_faq.csv (16 questions)`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Module 11 Summary",
      subtitle: "What you built",
      built: [
        { tag: "11_1", title: "A database server", text: "The official SQLite server on our shop.db" },
        { tag: "11_3", title: "Two servers, one report", text: "SQLite reads, the filesystem server writes" },
        { tag: "11_4", title: "A browser server", text: "Playwright logs in to a practice site" },
        { tag: "11_5", title: "An agent with MCP tools", text: "LangGraph over two ready-made servers" },
        { tag: "11_6", title: "A server on the network", text: "HTTP, protected by a token" },
      ],
      takeaways: [
        "Check for a ready-made server before writing one",
        "Give a server only what it needs: one folder, one database",
        "A plain script can join servers; no LLM needed",
        "MCP tools work in any agent framework",
        "A server on the network must check every caller",
      ],
      next: "Module 12: Deep Agents – Reflection, Planning and Memory",
    },
  ],
};
