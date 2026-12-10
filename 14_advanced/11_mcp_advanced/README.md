# Module 11 – Ready-made MCP servers

Demos for module 11 of the advanced deck, in slide order. Module 10 taught us to write our own servers; here we use
servers that others have written, on the same shop. Run `../10_mcp/10_1_create_database.py` first: every demo reads
`../10_mcp/shop.db`. Output files go to `reports/` (created on first run).

| # | Script | What it shows | Needs |
|---|---|---|---|
| 11_1 | `11_1_sqlite_server.py` | The official SQLite server (`mcp-server-sqlite`) on a copy of `shop.db` (`reports/shop_copy.db`): list its tools, find the tables (`list_tables`, `describe_table`), read Asha Rao's orders, then `write_query` deletes them - generic tools can do anything | – |
| 11_2 | `11_2_filesystem_server.py` | The official filesystem server, allowed only `reports/`: write and read a file, then a read outside is refused | Node.js (`npx`) |
| 11_3 | `11_3_two_servers_report.py` | Two servers, no LLM: SQLite reads all orders, the filesystem server writes `reports/orders_report.md` | Node.js |
| 11_4 | `11_4_playwright_login.py` | Microsoft's Playwright server: log in to a practice site, wrong then right password (a browser window opens) | Node.js |
| 11_5 | `11_5_langgraph_agent.py` | A LangGraph agent (`MultiServerMCPClient` + `create_react_agent`) over the SQLite and filesystem servers: asked for spend per customer and undelivered orders (no table names given), it finds the tables, writes its own SQL (printed) and writes `reports/shop_summary.md` | Node.js, `OPENAI_API_KEY` |
| 11_6 | `11_6_http_server_with_token.py` | Our shop tool served over HTTP (`http://localhost:8000/mcp`) with two tokens: `staff-token` sees every order, `asha-token` only Asha Rao's; the tool reads the caller with `get_access_token()` | – |
| 11_7 | `11_7_http_client.py` | Calls 11_6 five times: no token and a wrong token (401), Asha for herself (works), Asha for Rahul (refused), staff for Rahul (works) | 11_6 running in another terminal |

The tokens in 11_6/11_7 are written in the code on purpose, to keep the demo short. A real server gets its tokens from a
login server (OAuth2).

## Exercise

`11_8_exercise_library.py` – a practice problem on the second case study (WorldReads Library, data in `../library_case/`). No solution is given.
