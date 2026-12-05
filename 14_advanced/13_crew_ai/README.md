# Module 13 – Multi-agent orchestration with CrewAI

Demos for module 13 of the advanced deck, in slide order. They all use module 10's shop: Asha Rao and the mouse that
stopped working. 13_2, 13_3, 13_4 and 13_5 read `../10_mcp/shop.db` or `../10_mcp/data/product_faq.txt`, so run
`../10_mcp/10_1_create_database.py` first. Every demo needs `OPENAI_API_KEY`.

| # | Script | What it shows |
|---|---|---|
| 13_1 | `13_1_crewai_basics.py` | One agent, one task, one crew: a reply to Asha |
| 13_2 | `13_2_context.py` | Order Clerk (a tool over `shop.db`) → Reply Writer; `context=[lookup_task]` passes the clerk's result on |
| 13_3 | `13_3_crew_vs_flow.py` | A Flow (`@start`, `@router`, `@listen`) sorts each message: support questions go to a crew, anything else gets a polite no |
| 13_4 | `13_4_hierarchical_crew.py` | A Support Manager hands out the work to an Order Clerk, a Policy Expert and a Reply Writer, then decides |
| 13_5 | `13_5_knowledge.py` | The policy file as the agent's knowledge (`knowledge_sources`) |
| 13_6 | `13_6_structured_output.py` | The Case Checker fills in a `CaseDecision` (`output_pydantic`); plain code reads its fields |
| 13_7 | `13_7_crew_inside_langgraph.py` | A crew inside a LangGraph node; a plain-code check of the house rules sends the reply back once |

The first CrewAI run may ask whether to show execution traces; any answer is fine.

## Exercise

`13_8_exercise_library.py` – a practice problem on the second case study (WorldReads Library, data in `../library_case/`). No solution is given.
