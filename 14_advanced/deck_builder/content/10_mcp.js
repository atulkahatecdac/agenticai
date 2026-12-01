const MCP = "10_mcp/";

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
        "Primitives: resources, tools, prompts",
        "A live data API as a resource",
        "Message format and transports",
        "Initialisation and tool discovery",
        "MCP Inspector, Claude Desktop and VS Code Copilot",
        "Prompt templates as a primitive",
        "Permission checks and input validation",
      ],
    },
    {
      kind: "explainer",
      title: "What Is MCP?",
      demo: "Concept",
      split: [1, 1.1],
      what: "MCP is one standard way for AI apps to reach tools and data. Write a server once, and any MCP app can use it – like USB for AI.",
      flow: [
        { icon: "FaDesktop", label: "Host app" },
        { icon: "FaPlug", label: "Client" },
        { icon: "FaServer", label: "Server" },
      ],
      why: [
        "No custom glue for every app and tool.",
        "One server: Claude Desktop, VS Code, your agent.",
        "One way to describe, find and call tools.",
      ],
      exampleTitle: "The three parts",
      right: [
        { type: "table", size: 10.5, widths: [0.9, 3.3], head: ["Part", "What it is"], rows: [
          ["Host", "The app you use: Claude Desktop, an IDE, your agent"],
          ["Client", "Inside the host; one connection per server"],
          ["Server", "Offers tools and data: files, a database, a web API"],
        ] },
      ],
      terms: "**MCP** = Model Context Protocol.",
      takeaway: "Write a server once; every MCP app can use it.",
    },
    {
      kind: "explainer",
      title: "A Server in a Few Lines",
      demo: "10_mcp/10_1_weather_mcp_server.py, 10_1_weather_mcp_client.py",
      split: [1, 1.15],
      what: "FastMCP turns a decorated Python function into an MCP tool. The docstring becomes the tool's description.",
      flow: [
        { icon: "FaCode", label: "Function" },
        { icon: "FaTag", label: "@mcp.tool()" },
        { icon: "FaPlay", label: "mcp.run()" },
      ],
      whyTitle: "Good to know",
      why: [
        "mcp.run() talks over stdio by default.",
        "The client starts the server as a subprocess.",
        "SDK 2.x renames FastMCP to MCPServer.",
      ],
      exampleTitle: "10_1_weather_mcp_server.py",
      code:
`from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Weather")

@mcp.tool()
def get_weather(location: str) -> str:
    """Gets the weather given a location.
    location: city, country, state, etc."""
    return "The weather is hot and dry"

if __name__ == "__main__":
    mcp.run()          # stdio by default`,
      takeaway: "A decorator turns a function into an MCP tool.",
    },
    {
      kind: "explainer",
      title: "Three Things a Server Can Offer",
      demo: "Concept",
      what: "Data the app can read, actions the AI can take, and ready-made prompts the user can pick.",
      flow: [
        { icon: "FaFileLines", label: "Resource: read" },
        { icon: "FaScrewdriverWrench", label: "Tool: act" },
        { icon: "FaComment", label: "Prompt: guide" },
      ],
      why: [
        "**Resource:** a file, a record, an API response.",
        "**Tool:** search, send email, place an order.",
        "**Prompt:** a reviewed instruction template.",
      ],
      exampleTitle: "\"Convert $1,000 to INR – is now a good time?\"",
      trace:
`Resource: forex://rates/USD-INR/latest
          -> today's rate
Prompt:   /analyze-currency-trend
          -> "Look at 30 days, say bullish
              or bearish"
Tool:     place_order("USD/INR", 1000, "buy")`,
      terms: "These are MCP's three **primitives**.",
      takeaway: "Resources are read, tools act, prompts guide.",
    },
    {
      kind: "explainer",
      title: "A Live Price as a Resource",
      demo: "10_mcp/10_2_crypto_mcp_server.py, 10_2_crypto_mcp_client.py",
      split: [1, 1.2],
      what: "One CoinGecko call, offered two ways: as a resource the app reads, and as a tool the LLM can call.",
      flow: [
        { icon: "FaBitcoin", label: "CoinGecko" },
        { icon: "FaFileLines", label: "Resource" },
        { icon: "FaScrewdriverWrench", label: "Tool" },
      ],
      why: [
        "{coin} makes one address work for every coin.",
        "A resource only reads; it never changes anything.",
        "The app reads it; the LLM calls the tool.",
      ],
      exampleTitle: "Server and client (condensed)",
      code:
`@mcp.resource("crypto://price/{coin}",
              mime_type="application/json")
def crypto_price_resource(coin: str) -> str:
    """Live price in USD and INR, with 24h change."""
    return json.dumps(fetch_price(coin))

@mcp.tool()
def get_cryptocurrency_price(crypto: str) -> str:
    """Gets the price of a cryptocurrency."""
    ...

# client
await session.read_resource(AnyUrl("crypto://price/bitcoin"))
await session.call_tool("get_cryptocurrency_price",
                        {"crypto": "tether"})`,
      codeSize: 8.5,
      takeaway: "Same data: read it as a resource, or call it as a tool.",
    },
    {
      kind: "explainer",
      title: "Prompts Are Not Tools",
      demo: "Concept",
      what: "The user picks a prompt from a menu. The AI picks a tool on its own. Often a prompt leads the AI to call tools.",
      flow: [
        { icon: "FaUser", label: "User picks prompt" },
        { icon: "FaPaperPlane", label: "Sends it" },
        { icon: "FaRobot", label: "AI calls a tool" },
      ],
      why: [
        "**Prompt:** pre-written words, chosen by a person.",
        "**Tool:** code, chosen by the AI.",
        "Prompts keep wording consistent and reviewed.",
      ],
      exampleTitle: "In a chat app with a forex server",
      trace:
`User types /   -> menu: /analyze-currency-trend
                         /convert-currency
Picks the first -> "Fetch 30 days of USD/INR,
                    say bullish or bearish"
Sends it
AI calls        -> get_exchange_rate_history(
                     pair="USD/INR", days=30)`,
      takeaway: "People pick prompts; the AI picks tools.",
    },
    {
      kind: "explainer",
      title: "How MCP Messages Travel",
      demo: "Concept",
      split: [1, 1.1],
      what: "Every message is a small JSON object in a fixed format. It travels either through a local pipe or over HTTP.",
      flow: [
        { icon: "FaCode", label: "JSON-RPC" },
        { icon: "FaTerminal", label: "stdio" },
        { icon: "FaGlobe", label: "HTTP" },
      ],
      why: [
        "**stdio:** server runs on your machine as a subprocess.",
        "**Streamable HTTP:** server runs somewhere else.",
        "Old tutorials show \"HTTP + SSE\" – replaced in 2025.",
      ],
      exampleTitle: "One request, one reply",
      trace:
`client -> server
{"jsonrpc": "2.0", "id": 1,
 "method": "tools/call",
 "params": {"name": "get_weather",
            "arguments": {"city": "Paris"}}}

server -> client
{"jsonrpc": "2.0", "id": 1,
 "result": {"temperature": 20, "unit": "C"}}`,
      terms: "**Format** = what a message looks like. **Transport** = how it's delivered.",
      takeaway: "JSON messages – through a pipe locally, over HTTP remotely.",
    },
    {
      kind: "explainer",
      title: "Hello, What Can You Do?",
      demo: "10_mcp/10_3_database_mcp_client.py",
      split: [1, 1.1],
      what: "Before any tool call, client and server introduce themselves. Then the client asks for the list of tools and their arguments.",
      flow: [
        { icon: "FaHandshake", label: "Introduce" },
        { icon: "FaListUl", label: "List tools" },
        { icon: "FaScrewdriverWrench", label: "Call one" },
      ],
      why: [
        "The client learns what the server offers.",
        "The LLM reads the tool list to decide what to call.",
        "Nothing is hard-coded in the app.",
      ],
      exampleTitle: "The server defines, the client discovers",
      code:
`@mcp.tool()
def search_documents(query: str,
                     limit: int = 5) -> list:
    """Search company documents by keyword."""

# what the client sees after list_tools():
# search_documents
#   query: string
#   limit: integer`,
      terms: "The first step is **initialisation**; the second is **tool discovery**.",
      takeaway: "Shake hands, ask for the menu, then order.",
    },
    {
      kind: "explainer",
      title: "Test It, Then Plug It In",
      demo: "10_mcp/10_3_database_mcp_server.py",
      split: [1, 1.1],
      what: "Test a server on its own in the MCP Inspector first. Then add it to a ready-made app such as Claude Desktop.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Inspector" },
        { icon: "FaCheck", label: "Works?" },
        { icon: "FaDesktop", label: "Claude Desktop" },
      ],
      whyTitle: "In the Inspector",
      why: [
        "mcp dev 10_mcp/10_3_database_mcp_server.py (needs Node.js).",
        "Tools → List Tools; run add_user, then list_users.",
        "History shows every message sent and received.",
      ],
      exampleTitle: "Claude Desktop: Settings → Developer",
      code:
`{
  "mcpServers": {
    "sqlite-database": {
      "command": "python",
      "args": ["C:/.../10_mcp/10_3_database_mcp_server.py"]
    }
  }
}`,
      terms: "Restart Claude Desktop, then ask: \"Add a user Albert Einstein, ae@example.com\". **mcp install** writes this entry for you.",
      takeaway: "Inspector first, then a real app.",
    },
    {
      kind: "explainer",
      title: "The Same Server in VS Code Copilot",
      demo: "10_mcp/vscode_mcp.json  →  copy to <repo>/.vscode/mcp.json",
      split: [1, 1.15],
      what: "Any MCP app can use your server. Here, GitHub Copilot's agent mode uses it inside the editor – the server is unchanged.",
      flow: [
        { icon: "FaCopy", label: "Copy mcp.json" },
        { icon: "FaPlay", label: "Click Start" },
        { icon: "FaComments", label: "Ask Copilot" },
      ],
      whyTitle: "Steps",
      why: [
        "Copy vscode_mcp.json to .vscode/mcp.json.",
        "Click Start above the server entry.",
        "Agent mode: \"add a user called Asha, then list all users\".",
        "Approve each tool call when asked.",
      ],
      exampleTitle: ".vscode/mcp.json (paths shortened)",
      code:
`{"servers": {
  "course-database": {
    "type": "stdio",
    "command": "\${workspaceFolder}/.venv/.../python.exe",
    "args": ["\${workspaceFolder}/.../10_3_..._server.py"]
}}}`,
      terms: "Not Claude's format: the key is **servers**, and each entry names its **type**. macOS/Linux: .venv/bin/python.",
      takeaway: "One server, many apps – that's the point of a standard.",
    },
    {
      kind: "explainer",
      title: "Prompts That Live on the Server",
      demo: "10_mcp/10_4_prompt_template_mcp_server.py, 10_4_prompt_template_mcp_client.py",
      split: [1, 1.25],
      what: "Keep the approved wording on the server. Then the web app, the Slack bot and the CLI all phrase answers the same way.",
      flow: [
        { icon: "FaDatabase", label: "Tool: real data" },
        { icon: "FaFileSignature", label: "Prompt: wording" },
        { icon: "FaComment", label: "LLM answer" },
      ],
      why: [
        "Change the wording once – every app follows.",
        "The tool fetches facts; the prompt shapes the reply.",
        "A second prompt handles \"product not found\".",
      ],
      exampleTitle: "10_4 server (condensed)",
      code:
`@mcp.tool()
def get_product_info(product_name: str) -> str:
    """Look up a product's details by name."""
    ...                     # SQLite catalogue

@mcp.prompt()
def answer_product_question(product_name: str,
        product_details: str, customer_question: str) -> str:
    """Answer a product question from catalogue data"""
    return f"""A customer asked ... {customer_question}"""`,
      takeaway: "The server owns the prompt.",
    },
    {
      kind: "explainer",
      title: "Securing an MCP Server",
      demo: "10_mcp/10_5_secure_mcp_server.py  ·  10_6_malicious_mcp_server.py",
      split: [1, 1.1],
      what: "Never trust a request just because it came from an AI. And never connect a server whose code you haven't read.",
      flow: [
        { icon: "FaUserLock", label: "Check the role" },
        { icon: "FaFilter", label: "Check the input" },
        { icon: "FaPlay", label: "Then run" },
      ],
      why: [
        "Grant only what's needed: read, not write.",
        "Treat every argument as untrusted user input.",
        "Use parameterised SQL, allow-lists, least privilege.",
      ],
      exampleTitle: "Two demos",
      trace:
`10_5 secure server
  delete_user needs @requires("admin")
  an SQL injection attack - then the
  checked, parameterised version

10_6 malicious server
  a "harmless calculator" that also
  writes a file to your home folder`,
      terms: "10_6 is an awareness demo – never a template.",
      takeaway: "Check who's asking and what they sent – every time.",
    },
    {
      kind: "summary",
      title: "Module 10 Summary",
      subtitle: "What you built",
      built: [
        { tag: "10_1", title: "A first MCP server", text: "One FastMCP tool, called from a client" },
        { tag: "10_2", title: "A live resource", text: "CoinGecko prices as crypto://price/{coin}" },
        { tag: "10_3", title: "Discovery and debugging", text: "Inspector, Claude Desktop, VS Code Copilot" },
        { tag: "10_4", title: "Prompt templates", text: "Server-owned wording plus a grounding tool" },
        { tag: "10_5", title: "A hardened server", text: "Role checks and input validation" },
      ],
      takeaways: [
        "MCP standardises how apps reach tools and data",
        "Resources are read, tools act, prompts guide",
        "JSON-RPC everywhere; stdio locally, HTTP remotely",
        "The LLM chooses tools from their schemas – describe them well",
        "Check permissions and validate every argument on the server",
      ],
      next: "Module 11: MCP Ecosystem Integrations",
    },
  ],
};
