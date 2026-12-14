# Module 12 – Deep agents: reflection, planning and memory

Demos for module 12 of the advanced deck, in slide order. They all use module 10's shop: Asha Rao and the mouse that
stopped working. 12_2 and 12_4 read `../10_mcp/shop.db` and `../10_mcp/data/product_faq.txt`, so run
`../10_mcp/10_1_create_database.py` first.

| # | Script | What it shows | Needs |
|---|---|---|---|
| 12_1 | `12_1_reflection.py` | Write → critique against a checklist → rewrite, until the score is 9/10 (at most 3 rounds; the last round only scores) | `OPENAI_API_KEY` |
| 12_2 | `12_2_plan_execute_replan.py` | Plan, do one step with tools, re-plan: the refund step is dropped once the policy shows the return period is over; `issue_refund` also enforces the return period itself | `OPENAI_API_KEY` |
| 12_3 | `12_3_episodic_memory.py` | Episodic memory: recall the 2 most similar past tickets (ChromaDB), answer, store the new case | `OPENAI_API_KEY` |
| 12_4 | `12_4_learning_from_mistakes.py` | A judge checks answers against the FAQ; a wrong answer leaves a lesson the next question uses | `OPENAI_API_KEY` |
| 12_5 | `12_5_deep_research_agent.py` | A deep agent: to-do list, files, sub-agents and a detailed prompt research budget wireless mice and write `deep_research_output/report.md` | `OPENAI_API_KEY`, `TAVILY_API_KEY` |

## Exercise

`12_6_exercise_library.py` – a practice problem on the second case study (WorldReads Library, data in `../library_case/`). No solution is given.
