const MCP = "11_mcp_advanced/";

module.exports = {
  section: "Module 11 – MCP Ecosystem Integrations",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 11",
      title: "MCP Ecosystem Integrations",
      subtitle: "Ready-made MCP servers for databases, files, GitHub and browsers – and agents that use several at once",
      goals: [
        { icon: "FaCubes", title: "Know where servers come from", text: "official, community and enterprise" },
        { icon: "FaDatabase", title: "Use ready-made servers", text: "SQLite, filesystem, GitHub, Playwright" },
        { icon: "FaDiagramProject", title: "Give MCP tools to an agent", text: "two servers, one LangGraph agent" },
        { icon: "FaServer", title: "Plan for production", text: "server layout, gateways, auth, monitoring" },
      ],
      agenda: [
        "Official, community and enterprise servers",
        "SQLite MCP server",
        "Filesystem MCP server",
        "GitHub MCP server (optional): tokens and Claude Desktop",
        "Playwright MCP server",
        "MCP tools in a LangGraph agent",
        "A two-server report",
        "MCP in production",
      ],
    },
    {
      kind: "explainer",
      title: "Where MCP Servers Come From",
      demo: "Concept",
      what: "Before writing a server, check whether one already exists. Many are ready to use.",
      flow: [
        { icon: "FaCertificate", label: "Official" },
        { icon: "FaUsers", label: "Community" },
        { icon: "FaBuilding", label: "Your company" },
      ],
      why: [
        "**Official:** made by the product's own team.",
        "**Community:** open source, for popular services.",
        "**Your company:** private servers in front of HR, CRM, banking.",
      ],
      exampleTitle: "Examples",
      trace:
`Official:   Filesystem, Git, Fetch, GitHub,
            Playwright
Community:  Google Drive, Slack, Notion,
            Jira, PostgreSQL, SQLite, Redis
Your own:   HR, CRM, ERP, customer database

List: github.com/modelcontextprotocol/servers`,
      takeaway: "Reuse a server before you write one.",
    },
    {
      kind: "explainer",
      title: "A Database Through MCP",
      demo: MCP + "11_1_sqlite_mcp.py",
      split: [1, 1.15],
      what: "The official SQLite server sits in front of one database file. The client asks which tools exist and uses them – no database code of its own.",
      flow: [
        { icon: "FaPlay", label: "Start server" },
        { icon: "FaListUl", label: "list_tools()" },
        { icon: "FaScrewdriverWrench", label: "Call tools" },
      ],
      why: [
        "The client asks what's there.",
        "pip install mcp-server-sqlite.",
        "Works in any MCP app.",
      ],
      exampleTitle: "Our run",
      trace:
`Tools: read_query, write_query, create_table,
       list_tables, describe_table,
       append_insight
create_table -> books
write_query  -> 3 books
read_query   -> The Pragmatic Programmer 1999,
                Clean Code 2008, Designing
                Data-Intensive Applications 2017`,
      takeaway: "Talk to a database with no database code in the client.",
    },
    {
      kind: "explainer",
      title: "Files Through MCP",
      demo: MCP + "11_2_filesystem_mcp.py",
      split: [1, 1.15],
      what: "The official filesystem server is started with one allowed folder. Every file operation stays inside it.",
      flow: [
        { icon: "FaFolderOpen", label: "Allowed folder" },
        { icon: "FaLock", label: "Sandboxed" },
        { icon: "FaBan", label: "Outside: refused" },
      ],
      why: [
        "The AI can read and write files – but only where you say.",
        "16 tools: read, write, edit, move, search, list…",
        "Needs Node.js (it runs with npx).",
      ],
      exampleTitle: "Our run",
      trace:
`write_file notes/todo.txt -> ok
read_text_file notes/todo.txt
  1. Buy milk
  2. Finish MCP demo
read_text_file ../11_1_sqlite_mcp.py
  Access denied - path outside
  allowed directories`,
      takeaway: "File access, fenced in.",
    },
    {
      kind: "explainer",
      title: "GitHub Through MCP (Optional)",
      demo: MCP + "11_3_github_mcp_readonly.py, 11_4_github_mcp_write.py",
      what: "GitHub's own MCP server runs in Docker. Two tokens keep reading and writing apart: one can only read, one can only touch a sandbox repo.",
      flow: [
        { icon: "FaDocker", label: "Docker" },
        { icon: "FaKey", label: "Token" },
        { icon: "FaGithub", label: "GitHub tools" },
      ],
      whyTitle: "Make a token",
      why: [
        "GitHub → Settings → Developer settings.",
        "Personal access tokens → Fine-grained → Generate.",
        "Short expiry (7–30 days); copy it – shown once.",
        "Docker Desktop must be running.",
      ],
      exampleTitle: ".env",
      code:
`GITHUB_READONLY_TOKEN=github_pat_...
#   public repositories, read-only
GITHUB_WRITE_TOKEN=github_pat_...
#   only the sandbox repo; Contents + Issues: write
GITHUB_DEMO_OWNER=<your user>
GITHUB_DEMO_REPO=mcp-demo-sandbox`,
      takeaway: "Give each demo the smallest token that works.",
    },
    {
      kind: "explainer",
      title: "Managing a Repo from Claude Desktop",
      demo: "Claude Desktop  ·  config pattern from " + MCP + "11_3_github_mcp_readonly.py",
      split: [1, 1.2],
      what: "Register the same Docker image in Claude Desktop. Then manage the sandbox repo in plain English.",
      flow: [
        { icon: "FaGear", label: "Add config" },
        { icon: "FaRotateRight", label: "Restart" },
        { icon: "FaComments", label: "Ask" },
      ],
      whyTitle: "Try",
      why: [
        "\"List the open issues in mcp-demo-sandbox\"",
        "\"Add CHANGELOG.md, then open an issue\"",
        "Claude asks before every write.",
        "Add \"--read-only\" to browse only.",
      ],
      exampleTitle: "claude_desktop_config.json",
      code:
`{
  "mcpServers": {
    "github": {
      "command": "docker",
      "args": ["run", "-i", "--rm",
               "-e", "GITHUB_PERSONAL_ACCESS_TOKEN",
               "ghcr.io/github/github-mcp-server",
               "stdio", "--toolsets=repos,issues"],
      "env": {"GITHUB_PERSONAL_ACCESS_TOKEN":
              "github_pat_..."}
    }
  }
}`,
      takeaway: "Same server, now driven by plain English.",
    },
    {
      kind: "explainer",
      title: "A Browser Through MCP",
      demo: MCP + "11_5_playwright_mcp_login.py",
      split: [1, 1.1],
      what: "Microsoft's Playwright server turns a web browser into tools: open a page, fill a form, click, read the result.",
      flow: [
        { icon: "FaGlobe", label: "Open page" },
        { icon: "FaKeyboard", label: "Fill + click" },
        { icon: "FaEye", label: "Check the page" },
      ],
      why: [
        "Reach systems that have no API – only a website.",
        "Give these tools to an agent: it uses web pages like a person.",
        "Runs with npx @playwright/mcp; a browser window opens.",
      ],
      exampleTitle: "Our run: a practice login page",
      code:
`await session.call_tool("browser_navigate", {"url": LOGIN_PAGE})
await session.call_tool("browser_fill_form", {"fields": [...]})
result = await session.call_tool("browser_click",
    {"target": "#submit-login", "element": "Login button"})
return "Page URL: .../secure" in result.content[0].text

# Wrong password -> logged in: False
# Right password -> logged in: True`,
      codeSize: 8.5,
      takeaway: "No API? Let the agent use the website.",
    },
    {
      kind: "explainer",
      title: "MCP Tools in a LangGraph Agent",
      demo: MCP + "11_6_langgraph_agent_mcp_tools.py",
      split: [1, 1.3],
      what: "One client starts two MCP servers and turns their tools into normal LangChain tools. A ready-made agent then uses them.",
      flow: [
        { icon: "FaServer", label: "2 servers" },
        { icon: "FaPlug", label: "get_tools()" },
        { icon: "FaRobot", label: "One agent" },
      ],
      whyTitle: "Our run",
      why: [
        "get_cryptocurrency_price(ethereum) → $1,657",
        "convert_currency(USD → INR, 1657.42)",
        "→ about ₹1,53,115",
      ],
      exampleTitle: "11_6 (condensed)",
      code:
`client = MultiServerMCPClient({
    "crypto": {"transport": "stdio", "command": sys.executable,
               "args": [".../crypto_mcp_server.py"]},
    "forex":  {"transport": "stdio", "command": sys.executable,
               "args": [".../forex_mcp_server.py"]},
})
tools = await client.get_tools()
agent = create_react_agent(model=llm, tools=tools)
await agent.ainvoke({"messages": [{"role": "user",
    "content": "Price of ethereum in USD, and in INR?"}]})`,
      codeSize: 8.5,
      terms: "CrewAI can use MCP tools too (MCPServerAdapter in crewai-tools).",
      takeaway: "MCP tools become normal LangChain tools.",
    },

    {
      kind: "explainer",
      title: "Two Servers, One Report",
      demo: MCP + "11_7_two_server_report.py",
      split: [1, 1.15],
      what: "Ask a database through one MCP server, write the answer through another. No LLM at all – just a script in between.",
      flow: [
        { icon: "FaDatabase", label: "SQLite server" },
        { icon: "FaGears", label: "Our script" },
        { icon: "FaFolderOpen", label: "Files server" },
      ],
      why: [
        "The two servers never talk to each other.",
        "The script connects them.",
        "MCP helps plain automation too, not just agents.",
      ],
      exampleTitle: "Our run: reports/sales_report.md",
      trace:
`# Sales Report
## By region
West 5600, North 4600,
East 3500, South 1250
## By category
Technology 10400, Furniture 3500,
Office Supplies 1050
-> Successfully wrote to sales_report.md`,
      takeaway: "The client connects servers; servers stay independent.",
    },
    {
      kind: "explainer",
      title: "MCP in Production",
      demo: MCP + "authentication/version_1 → version_2 → version_3",
      split: [1, 1.1],
      what: "With real users, a server needs the same care as any web service: packaging, scaling, a front door, logins and logs.",
      whyTitle: "The authentication demos",
      why: [
        "version_1: a Tavily search server, no login.",
        "version_2: a fixed secret token.",
        "version_3: real OAuth2 tokens (Scalekit).",
      ],
      exampleTitle: "What changes",
      right: [
        { type: "table", size: 10.5, widths: [1.5, 2.9], head: ["Need", "How"], rows: [
          ["Packaging", "One Docker image per server"],
          ["Scaling", "Several copies behind a load balancer"],
          ["Front door", "An API gateway: limits, routing"],
          ["Logins", "OAuth2 tokens, not shared secrets"],
          ["Logs", "Record every tool call"],
        ] },
      ],
      takeaway: "Treat an MCP server like any production web service.",
    },
    {
      kind: "summary",
      title: "Module 11 Summary",
      subtitle: "What you built",
      built: [
        { tag: "11_1", title: "Database and files", text: "SQLite and filesystem servers from a client" },
        { tag: "11_3", title: "GitHub", text: "Read-only and write access with scoped tokens" },
        { tag: "11_5", title: "A browser", text: "Playwright reading prices and logging in" },
        { tag: "11_6", title: "An agent with MCP tools", text: "Crypto + forex servers in one LangGraph agent" },
        { tag: "11_7", title: "A two-server report", text: "SQLite answers, the filesystem server writes" },
      ],
      takeaways: [
        "Reuse official and community servers first",
        "Scope access: allowed roots, fine-grained tokens",
        "The client composes servers; servers stay independent",
        "MCP tools plug straight into a LangGraph agent",
        "Production needs gateways, auth and monitoring",
      ],
      next: "Module 12: Deep Agents – Reflection, Planning and Memory",
    },
  ],
};
