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
        { icon: "FaDiagramProject", title: "Give MCP tools to agents", text: "LangChain, LangGraph and CrewAI" },
        { icon: "FaServer", title: "Plan for production", text: "server layout, gateways, auth, monitoring" },
      ],
      agenda: [
        "Official, community and enterprise servers",
        "SQLite MCP server",
        "Filesystem MCP server",
        "GitHub MCP server: tokens and Claude Desktop",
        "Playwright MCP server",
        "MCP with LangChain and LangGraph",
        "MCP with CrewAI",
        "A two-server report pipeline",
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
      demo: MCP + "11_1_sqlite_resource_mcp_client.py",
      what: "The SQLite MCP server sits in front of one database file. The client discovers its tools and calls them – no connection or cursor code.",
      flow: [
        { icon: "FaPlay", label: "Start server" },
        { icon: "FaListUl", label: "list_tools()" },
        { icon: "FaScrewdriverWrench", label: "Call tools" },
      ],
      why: [
        "Nothing hard-coded: the client asks what's there.",
        "The same server works with any MCP app.",
        "One database file per server.",
      ],
      exampleTitle: "Its tools",
      trace:
`create_table     run CREATE TABLE
write_query      INSERT, UPDATE, DELETE
read_query       SELECT
list_tables      which tables exist
describe_table   a table's columns`,
      takeaway: "Talk to a database with no database code in the client.",
    },
    {
      kind: "explainer",
      title: "Files Through MCP",
      demo: MCP + "11_2_filesystem_mcp_client.py",
      what: "The filesystem server is started with a list of allowed folders. Every file operation stays inside them.",
      flow: [
        { icon: "FaFolderOpen", label: "Allowed folders" },
        { icon: "FaLock", label: "Sandboxed" },
        { icon: "FaBan", label: "Outside: refused" },
      ],
      why: [
        "The AI can read and write files – but only where you say.",
        "No custom file-handling code in the client.",
        "Paths outside the allowed folders are rejected.",
      ],
      exampleTitle: "Its tools",
      trace:
`read_file            read_multiple_files
write_file           edit_file
create_directory     list_directory
move_file            search_files
get_file_info        list_allowed_directories`,
      takeaway: "File access, fenced in.",
    },
    {
      kind: "explainer",
      title: "GitHub Through MCP",
      demo: MCP + "11_3_github_mcp_readonly_client.py, 11_4_github_mcp_write_client.py",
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
      demo: "Claude Desktop  ·  config pattern from " + MCP + "11_3_github_mcp_readonly_client.py",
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
      demo: MCP + "11_5_playwright_mcp_gold_price_client.py, 11_6_playwright_mcp_login_demo_client.py",
      what: "Microsoft's Playwright server turns a web browser into tools: open a page, click, fill a form, read what's on screen.",
      flow: [
        { icon: "FaGlobe", label: "Open page" },
        { icon: "FaComputerMouse", label: "Click / type" },
        { icon: "FaEye", label: "Read screen" },
      ],
      why: [
        "Reach data that has no API – only a web page.",
        "Give these tools to an agent: it uses web UIs like a person.",
        "Runs with npx @playwright/mcp.",
      ],
      exampleTitle: "Two demos",
      trace:
`11_5 gold price
  browser_navigate  goldprice.org
  browser_wait_for  the page to load
  browser_find      the price on screen

11_6 login
  browser_fill_form  user + password
  browser_click      Log in
  browser_find       success or error?`,
      takeaway: "No API? Let the agent use the website.",
    },
    {
      kind: "explainer",
      title: "MCP Tools in a LangGraph Agent",
      demo: MCP + "11_7_langchain_…_tools.py, 11_7_2_…_flask.py, 11_8_langgraph_agent_mcp_tools.py",
      split: [1, 1.3],
      what: "One client connects to several MCP servers and turns their tools into normal LangChain tools.",
      flow: [
        { icon: "FaServer", label: "2 servers" },
        { icon: "FaPlug", label: "get_tools()" },
        { icon: "FaRobot", label: "One agent" },
      ],
      why: [
        "Crypto prices + exchange rates.",
        "ETH in USD → USD to INR.",
        "11_7 own loop; 11_8 LangGraph.",
      ],
      exampleTitle: "11_8 (condensed)",
      code:
`client = MultiServerMCPClient({
    "crypto": {"transport": "stdio",
               "command": sys.executable,
               "args": [".../crypto_mcp_server.py"]},
    "forex":  {"transport": "stdio",
               "command": sys.executable,
               "args": [".../forex_mcp_server.py"]},
})

tools = await client.get_tools()
agent = create_react_agent(model=llm, tools=tools)
await agent.ainvoke({"messages": [{"role": "user",
    "content": "Price of ethereum in USD, and in INR?"}]})`,
      takeaway: "MCP tools become normal LangChain tools.",
    },
    {
      kind: "explainer",
      title: "MCP Tools in CrewAI",
      demo: MCP + "11_9_crewai_mcp_tools.py",
      split: [1, 1.3],
      what: "The same two servers, wrapped as CrewAI tools by a small bridge we write ourselves.",
      flow: [
        { icon: "FaListUl", label: "list_tools()" },
        { icon: "FaWrench", label: "One BaseTool each" },
        { icon: "FaUsers", label: "Crew uses them" },
      ],
      why: [
        "Name, description, arguments copied.",
        "CrewAI isn't async: asyncio.run().",
        "Ready-made: MCPServerAdapter.",
      ],
      exampleTitle: "11_9 (condensed)",
      code:
`def mcp_tool_to_crewai(script, mcp_tool) -> BaseTool:
    class MCPTool(BaseTool):
        name: str = mcp_tool.name
        description: str = mcp_tool.description
        args_schema = schema_to_model(mcp_tool.inputSchema)

        def _run(self, **kwargs) -> str:
            return asyncio.run(
                call_mcp_tool(script, mcp_tool.name, kwargs))
    return MCPTool()

analyst = Agent(role="Crypto Price Analyst",
                tools=load_tools(), llm="gpt-4o-mini", ...)
Crew(agents=[analyst], tasks=[task]).kickoff()`,
      takeaway: "A small bridge makes MCP tools CrewAI tools.",
    },
    {
      kind: "explainer",
      title: "Two Servers, One Report",
      demo: MCP + "11_10_sqlite_to_filesystem_report_pipeline.py",
      what: "Query a database through one MCP server, write the report through another. No LLM at all – just a script in between.",
      flow: [
        { icon: "FaDatabase", label: "SQLite server" },
        { icon: "FaGears", label: "Our script" },
        { icon: "FaFolderOpen", label: "Files server" },
      ],
      why: [
        "The two servers never talk to each other.",
        "The client script connects them.",
        "MCP helps plain automation too, not just agents.",
      ],
      exampleTitle: "Sales report from the Superstore data",
      trace:
`1. load a sample of Kaggle orders (pandas)
2. read_query x4 on the SQLite server:
   by category, by region,
   top products, yearly trend
3. format the results as a report
4. write_file into reports/ on the
   filesystem server`,
      takeaway: "The client composes servers; servers stay independent.",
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
        { tag: "11_8", title: "Agents with MCP tools", text: "Crypto + forex servers in one ReAct agent" },
        { tag: "11_9", title: "A crew with MCP tools", text: "The same servers as CrewAI tools" },
      ],
      takeaways: [
        "Reuse official and community servers first",
        "Scope access: allowed roots, fine-grained tokens",
        "The client composes servers; servers stay independent",
        "MCP tools plug into LangChain, LangGraph and CrewAI",
        "Production needs gateways, auth and monitoring",
      ],
      next: "Module 12: Deep Agents – Reflection, Planning and Memory",
    },
  ],
};
