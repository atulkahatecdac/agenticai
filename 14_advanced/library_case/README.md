# Practice case study – WorldReads Library

Every module of the advanced course ends with an exercise on this second case study (the demos use the shop): a public library with branches in London, New York and Tokyo. Money is in US dollars.
The exercises give the problems and a starter file only – **no solutions**.

Data (run `python create_library_db.py` once; `library.db` is not in Git):

| File | What it holds |
|---|---|
| `create_library_db.py` | Creates `library.db`: 4 members (Emma Clarke, Daniel Brooks, Aiko Tanaka, and Leo Clarke on a child card), 6 books at 3 branches, 5 loans. "Today" is 5 Dec 2026, so Emma's *Pride and Prejudice* is 11 days overdue |
| `library_rules.txt` | The library's rules: membership, loans and renewals, fines, lost books, reservations, opening hours |
| `library_faq.csv` | 16 FAQ questions in 6 categories |

| Module | Exercise |
|---|---|
| 00 | `00_python_basics/00_26_exercise_library.py` – loops, functions, errors, files (no AI) |
| 01 | `01_basic_test/01_4_exercise_library.py` – dotenv, sync vs async questions |
| 02 | `02_shop_app/exercise_library_api.py` – FastAPI endpoints, streaming, a front end |
| 03 | `03_llm_examples/03_13_exercise_library.py` – few-shot, structured output, function calling, tokens |
| 04 | `04_rag/04_12_exercise_library.py` – Chroma search, filters, BM25 vs meaning, chunking, RAG by hand |
| 05 | `05_langchain/05_12_exercise_library.py` – a RAG chain with memory, multi-query, a parser |
| 06 | `06_langchain_agents/06_10_exercise_library.py` – tools, an agent loop, error handling, SQL |
| 07 | `07_langgraph/07_7_exercise_library.py` – a routing graph, a loan state machine, a node test |
| 08 | `08_langgraph_cycles_HIL_persistence/08_8_exercise_library.py` – approval gate, crash recovery, Send |
| 09 | `09_langsmith/09_8_exercise_library.py` – tracing, a dataset, evaluators, v1 vs v2 |
| 10 | `10_mcp/10_10_exercise_library_server.py` – a library MCP server |
| 11 | `11_mcp_advanced/11_8_exercise_library.py` – ready-made SQLite and filesystem servers |
| 12 | `12_deep_agents/12_6_exercise_library.py` – reflection, re-planning, episodic memory |
| 13 | `13_crew_ai/13_8_exercise_library.py` – a two-agent crew, knowledge, a Flow |
| 14 | `14_agentic_rag_graph_rag/14_7_exercise_library.py` – Self-RAG, CRAG, GraphRAG |
| 15 | `15_n8n/15_13_exercise_library.md` – n8n workflows |
| 16 | `16_guardrails/16_8_exercise_library.py` – keep member phone numbers private |
| 17 | `17_Monitoring_Evaluation_and_Fine_Tuning/17_7_exercise_library.py` – spans, metrics, drift, budget |
| 18 | `18_Dockerizing/4_exercise_library/README.md` – Dockerfile and Compose |
| 19 | `19_capstone/exercise_library_capstone.md` – the whole assistant as a capstone |
