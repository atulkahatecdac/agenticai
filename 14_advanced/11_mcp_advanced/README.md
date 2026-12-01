# Module 11 – MCP: Ecosystem Integrations

Demos for module 11 of the advanced deck, in slide order. Run each one from anywhere, for example
`python 14_advanced/11_mcp_advanced/11_7_two_server_report.py`.

| # | Script | What it shows | Needs |
|---|---|---|---|
| 11_1 | `11_1_sqlite_mcp.py` | The official SQLite MCP server (`mcp-server-sqlite`): list its tools, create a table, read it back | – |
| 11_2 | `11_2_filesystem_mcp.py` | The official filesystem MCP server, fenced into `fs_sandbox/` (a read outside it is refused) | Node.js (`npx`) |
| 11_3 | `11_3_github_mcp_readonly.py` | GitHub's MCP server in Docker, read-only (optional) | Docker, `GITHUB_READONLY_TOKEN` |
| 11_4 | `11_4_github_mcp_write.py` | The same server writing a file and an issue to a throwaway repo (optional). The deck also shows the Claude Desktop config | Docker, `GITHUB_WRITE_TOKEN`, `GITHUB_DEMO_OWNER/REPO` |
| 11_5 | `11_5_playwright_mcp_login.py` | Microsoft's Playwright MCP server: log in to a practice site, wrong then right password | Node.js |
| 11_6 | `11_6_langgraph_agent_mcp_tools.py` | Two MCP servers' tools in one LangGraph agent (`MultiServerMCPClient` + `create_react_agent`) | `OPENAI_API_KEY`, `EXCHANGE_RATE_API_KEY` |
| 11_7 | `11_7_two_server_report.py` | Two servers, no LLM: SQLite answers two questions, the filesystem server writes `reports/sales_report.md` | Node.js |

Supporting files:

- `crypto_mcp_server.py` (CoinGecko, no key) and `forex_mcp_server.py` (`EXCHANGE_RATE_API_KEY`) are the two
  servers that 11_6 gives to its agent.
- `authentication/version_1` → `version_2` → `version_3` is the "MCP in production" slide: a Tavily-search MCP server
  with no auth, then a static Bearer token, then real OAuth2 tokens from Scalekit (`TAVILY_API_KEY`, plus
  `MCP_ACCESS_TOKEN` for v2 and the `SCALEKIT_*` settings for v3).
