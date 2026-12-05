# Module 14 – Agentic RAG and GraphRAG

Demos for module 14 of the advanced deck, in slide order. All of them search the shop's help centre,
`help_centre.txt` (42 short statements), through `shop_kb.py` (an in-memory ChromaDB store and a `search()`
function). Each demo runs plain RAG first, then the fix, on the same question. Every demo needs `OPENAI_API_KEY`.

| # | Script | What it shows | Also needs |
|---|---|---|---|
| 14_1 | `14_1_ragas_evaluation.py` | RAGAS scores for the same question, finding 1 statement vs 3: recall shows the search missed the refund rule | – |
| 14_2 | `14_2_self_rag.py` | Self-RAG: a stronger model checks the draft; a missing fact is searched for, then the answer is rewritten | – |
| 14_3 | `14_3_corrective_rag.py` | Corrective RAG: grade the found statements; if none helps, search the web | `TAVILY_API_KEY` |
| 14_4 | `14_4_hyde_and_multi_query.py` | HyDE (search with a made-up answer) and multi-query (search with 3 rewordings) | – |
| 14_5 | `14_5_graph_rag.py` | GraphRAG: statements become a graph of facts; mouse -> KeyFix -> its workshops | – |
| 14_6 | `14_6_multi_hop_reasoning.py` | Multi-hop: search, ask what is still missing, search again | – |

LLM answers vary a little from run to run; the slides show one real run.

## Exercise

`14_7_exercise_library.py` – a practice problem on the second case study (WorldReads Library, data in `../library_case/`). No solution is given.
