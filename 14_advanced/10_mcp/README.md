# Module 10 – Model Context Protocol (MCP)

Demos for module 10 of the advanced deck, in slide order. They all use one small shop: a SQLite database of
customers and orders (`shop.db`) and a product FAQ (`data/product_faq.txt`). Run `10_1` first to create the database.

| # | Script | What it shows | How to run |
|---|---|---|---|
| 10_1 | `10_1_create_database.py` | Creates `shop.db` (3 customers, 4 orders). Plain Python, no MCP yet | `python 10_1_create_database.py` |
| 10_2 | `10_2_first_mcp_server.py` | A first server: one SQL tool, `get_customer_orders` | `mcp dev 10_2_first_mcp_server.py` (MCP Inspector, needs Node.js) |
| 10_3 | `10_3_claude_desktop_config.json` | The 10_2 server, plus the official `fetch` server, in Claude Desktop | Settings → Developer → Edit Config; change both `C:\path\to\agenticai` paths to your clone, restart, ask "What did Asha Rao order?". `fetch` runs with `uvx` (comes with uv) |
| 10_4 | `10_4_resources_prompts.py` | Static resources (`shop://schema`, `shop://faq`) and a prompt template (`complaint_reply`) | `mcp dev 10_4_resources_prompts.py` |
| 10_5 | `10_5_live_resource.py` | Live resources: `shop://stats` from our database and `products://{product_id}` from the Fake Store API | `mcp dev 10_5_live_resource.py` |
| 10_6 | `10_6_rag_server.py` | RAG as a tool: `search_product_faq` over the FAQ in ChromaDB | `mcp dev 10_6_rag_server.py` |
| 10_7 | `10_7_secure_server.py` | Permission scopes (role from `SHOP_ROLE`) and input validation | `npx @modelcontextprotocol/inspector -e SHOP_ROLE=viewer uv run --with mcp mcp run 10_7_secure_server.py`, then try `staff` and `admin` |
| 10_8 | `10_8_shop_assistant_server.py` | One server for our own data: SQL + RAG tools | `mcp dev 10_8_shop_assistant_server.py` |
| 10_9 | `10_9_agent_mcp_client.py` | An OpenAI Agents SDK agent using two MCP servers: ours (10_8, stdio) and Tavily's hosted web search (HTTP) | `python 10_9_agent_mcp_client.py` (needs `OPENAI_API_KEY` and `TAVILY_API_KEY`) |

Module 11 (ready-made MCP servers) continues in `../11_mcp_advanced/`.

## Exercise

`10_10_exercise_library_server.py` – a practice problem on the second case study (WorldReads Library, data in `../library_case/`). No solution is given.
