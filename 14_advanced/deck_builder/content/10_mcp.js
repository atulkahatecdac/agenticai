// Ported from the hand-edited deck (2026-12-04): the .pptx is the final word, layouts here are close, not exact.
// DEMO lines are written as on the deck (script name or the command to run, from inside 10_mcp/).
const note = (text, size = 12) => ({ type: "callout", style: "note", size, text });

module.exports = {
  section: "Module 10 – Model Context Protocol",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 10",
      title: "Model Context Protocol (MCP)",
      subtitle: "One open standard for connecting AI apps to tools, data and prompts – write a server once, use it anywhere",
      goals: [
        { icon: "FaPlug", title: "Explain hosts, clients and servers", text: "and why a standard protocol helps" },
        { icon: "FaShapes", title: "Use the three primitives", text: "resources, tools and prompts – on a live API" },
        { icon: "FaRightLeft", title: "Follow and debug the messages", text: "JSON-RPC, transports, discovery, the MCP Inspector" },
        { icon: "FaShieldHalved", title: "Secure a server", text: "permission checks and input validation" },
      ],
      agenda: [
        "What MCP is: host, client, server",
        "Writing a server with FastMCP",
        "Connecting Claude Desktop",
        "Resources and prompts",
        "A live data API as a resource",
        "RAG as an MCP tool",
        "Permission checks and input validation",
        "One server for our data: SQL + RAG",
        "Our agent as MCP host",
      ],
    },
    {
      kind: "explainer",
      title: "What Is MCP?",
      demo: "Concept",
      what: "**Model Context Protocol (MCP)**: Open standard so that every AI app does not need custom code for every tool",
      flow: [
        { icon: "FaDesktop", label: "Host app" },
        { icon: "FaPlug", label: "Client" },
        { icon: "FaServer", label: "Server → DB/API/RAG" },
      ],
      whyTitle: "Primitives",
      why: [
        "**Tools** (the model does),",
        "**Resources** (the app reads),",
        "**Prompts** (the user picks)",
      ],
      left: [
        { type: "text", size: 12, text: "**Messages**\n**JSON-RPC**\n•  Local: **STDIO**\n•  Remote: **Streamable HTTP**" },
      ],
      exampleTitle: "The three parts",
      right: [
        { type: "table", size: 9.5, widths: [0.8, 3.2], head: ["Part", "What it is"], rows: [
          ["Host", "The app you use: Claude Desktop, an IDE, your agent"],
          ["Client", "Inside the host; one connection per server"],
          ["Server", "Offers tools and data: files, a database, a web API"],
        ] },
        { type: "cols", ratio: [1, 1.6], gap: 0.2, cols: [
          [{ type: "text", size: 11.5, text: "The model decides which tool to call and writes the answer\nMCP only carries the messages" }],
          [{ type: "code", size: 7.5, code:
`{
  "jsonrpc": "2.0", "id": 1,
  "method": "tools/call",
  "params": {
    "name": "get_customer_orders",
    "arguments": {
      "customer_name": "Asha Rao" } } }` }],
        ] },
      ],
    },
    {
      kind: "explainer",
      title: "Our First MCP Server",
      demo: "mcp dev 10_2_first_mcp_server.py (If you get a node.js error, Refer to https://nodejs.org/en/download)",
      split: [1, 1.3],
      what: "Three important points",
      flow: [
        { icon: "FaCode", label: "FastMCP()" },
        { icon: "FaTag", label: "@mcp.tool()" },
        { icon: "FaPlay", label: "mcp.run()" },
      ],
      whyTitle: "Good to know",
      why: ["Note: SDK 2.x renames FastMCP to MCPServer"],
      exampleTitle: "10_2_first_mcp_server.py",
      code:
`from mcp.server import FastMCP

mcp = FastMCP("Shop Orders")

@mcp.tool()
def get_customer_orders(customer_name: str) -> list[dict]:
    """Get all orders placed by a customer, by full name."""
    # Actual logic/code

if __name__ == "__main__":
    mcp.run()          # stdio by default`,
      codeSize: 8.5,
      right: [
        { type: "text", size: 10.5, text:
`Connect to the server
**Capability negotiation**: At the top, we see Servers – Tools – Prompts – Resources
Tool call: Click get_customer_orders() and Execute tool – Error Table does not exist
Now run 10_1_create_database.py first and retry the above` },
      ],
    },
    {
      title: "Connecting Claude Desktop",
      demo: "Concept",
      split: [1.6, 1],
      left: [
        { type: "text", size: 13, text:
`Claude Desktop, Cursor and many other apps can use MCP

Claude Desktop: Settings → Developer → Edit Config → paste 10_3_claude_desktop_config.json, change both C:\\path\\to\\agenticai paths to your own folder, restart

Note: There is also an official external server named fetch written by someone else => One host can use several MCP servers

Ask: What did Asha Rao order?` },
      ],
      right: [
        { type: "image", src: "claude_desktop_logo.png", h: 1.9, alt: "Claude logo" },
      ],
    },
    {
      title: "Resources and Prompts",
      demo: "mcp dev 10_4_resources_prompts.py\nIn the Inspector, use the Resources tab → Read, then the Prompts tab → Get,   In Claude Desktop, click + to attach shop://faq or pick the prompt",
      blocks: [
        { type: "flow", items: [
          { icon: "FaFileLines", label: "Static Resources" },
          { icon: "FaMessage", label: "Prompt Template" },
        ] },
        { type: "text", size: 13, text: "**Static resources:** shop://schema and shop://faq\n**Prompt template:** complaint_reply(customer_name, issue)" },
        { type: "table", size: 12, widths: [1.2, 3.6], headColor: "orange", head: ["MCP Primitive", "Description"], rows: [
          ["Tool", "An action called by the model to perform a task"],
          ["Resource", "Data that the application or user attaches as context"],
          ["Prompt", "A reusable template that the user selects from a menu"],
        ] },
      ],
    },
    {
      title: "A Live Data API as a Resource Endpoint",
      demo: "mcp dev 10_5_live_resource.py",
      blocks: [
        { type: "text", size: 12.5, text: "shop://stats is a re-read from our own local database on every request\nproducts://{product_id} is a **resource template** that gets live data from the Fake Store API (Internet HTTP call)" },
        { type: "image", src: "mcp_live_resource_endpoint.png", alt: "MCP server Shop Live Data: shop://stats from our database, products://{id} from the Fake Store API" },
      ],
    },
    {
      title: "RAG as an MCP Tool",
      demo: "mcp dev 10_6_rag_server.py",
      blocks: [
        { type: "text", size: 13, text:
`FAQ → paragraphs → embeddings → ChromaDB → search_product_faq returns the 2 best passages
RAG finds relevant answers, MCP server gets them, Model writes the answer (if used)
Test: "Laptop warranty?“, "Can I return a mobile?“, "How long does a refund take?"` },
      ],
    },
    {
      title: "Permission Checks and Input Validation",
      demo: "10_7_secure_server.py",
      blocks: [
        { type: "text", size: 12.5, text: "**Input validation and sanitization:** reject empty names, names over 80 characters, and unusual characters\n**Permission scopes:** a viewer can see the summary; staff can also read orders; an admin can also update orders" },
        note(
`Test:
npx @modelcontextprotocol/inspector -e SHOP_ROLE=viewer uv run --with mcp mcp run 10_7_secure_server.py
Then try changing role to staff and then admin`, 12.5),
        { type: "bullets", size: 11.5, items: [
          "get_customer_orders as a viewer → denied",
          "The name Robert'); DROP TABLE orders;-- → rejected",
          "update_order_status with the status Lost → rejected by type validation",
          "update_order_status with order 999 as admin → \"not found\"",
        ] },
      ],
    },
    {
      title: "One Server for Our Data",
      subtitle: "Shop Assistant server: SQL + RAG in one place",
      demo: "mcp dev 10_8_shop_assistant_server.py",
      blocks: [
        { type: "table", size: 11, widths: [1.4, 1.3, 2.6], headColor: "orange", head: ["Tool", "Source", "Answers"], rows: [
          ["get_customer_orders", "SQLite (shop.db)", "What did this customer buy, and when?"],
          ["search_product_faq", "ChromaDB (FAQ)", "What does our policy say?"],
        ], firstBold: false },
        note(
`•  One MCP server -> Two tools (SQL and RAG)
•  At startup, the server indexes the FAQ once with upsert, so it is safe to restart
•  The SQL tool returns facts and the RAG tool returns policy text
•  The server does not decide whether something is under warranty; the model reasons over both results
•  There's no web tool here on purpose. Tavily already publishes an MCP server, so writing our own would duplicate it`, 10.5),
        { type: "text", size: 10.5, text:
`get_customer_orders("Asha Rao") returns the Laptop (2025-08-14) and the Mouse (2026-11-20)
search_product_faq("mouse warranty") returns the Mouse passage (6-month warranty, 7-day returns)
Is Asha's mouse still under warranty, and can she return it? -> Neither tool can answer that alone
That is an agent's job` },
      ],
    },
    {
      title: "Our Agent as MCP Host",
      demo: "10_9_agent_mcp_client.py",
      blocks: [
        { type: "chain", size: 11, items: ["🤖 Our Agent", "🔌 MCP Client", "⚙️ MCP Server (Local)", "🗄️ SQL + 📚 RAG"] },
        { type: "chain", size: 11, items: ["🤖 Our Agent", "🔌 MCP Client", "🌐 MCP Server (Remote)", "🔍 Web Search"] },
        note("**Connect:** MCPServerStdio for our server, MCPServerStreamableHttp for Tavily's\n**Discover:** list_tools() on each server\n**Run:** Agent(..., mcp_servers=[shop, tavily]) and Runner.run()", 13),
      ],
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: A Library MCP Server",
      demo: "10_mcp/10_10_exercise_library_server.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. Tools: search_books, member_loans.", "2. Resources: library://rules, library://branch/{name}.", "3. Prompt: overdue_reminder, under 160 characters.", "4. Roles: members never see others' phone numbers."],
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
      title: "Module 10 Summary",
      subtitle: "What you built",
      built: [
        { tag: "10_2", title: "A first MCP server", text: "One SQL tool, in the Inspector and Claude Desktop" },
        { tag: "10_4", title: "Resources and prompts", text: "Static data, a live API, a prompt template" },
        { tag: "10_6", title: "RAG as a tool", text: "FAQ search in ChromaDB behind MCP" },
        { tag: "10_7", title: "A secured server", text: "Role scopes and input validation" },
        { tag: "10_9", title: "An agent as MCP host", text: "Our SQL + RAG server plus Tavily's" },
      ],
      takeaways: [
        "MCP standardises how apps reach tools and data",
        "Resources are read, tools act, prompts guide",
        "Write servers for your own data; reuse ready-made ones",
        "The LLM picks tools from their descriptions – write them well",
        "Check permissions and validate every argument on the server",
      ],
      next: "Module 11: MCP Ecosystem Integrations",
    },
  ],
};
