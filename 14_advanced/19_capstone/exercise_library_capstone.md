# Exercise – capstone (case study: WorldReads Library)

No solution is given. This is the case study you have practised on in every module, as one project.
Build it with the tools of your choice from the course. Data: `../library_case/`
(run `create_library_db.py` once).

## The assistant

Members of WorldReads Library chat with an assistant that can:

1. answer questions from the library rules and FAQ (RAG, with sources);
2. look up a member's loans, fines and reservations (tools over `library.db`);
3. renew a loan when the rules allow it (at most two renewals, not when reserved) – this changes the database;
4. send a fine waiver above $10 to a human (the chief librarian) and wait for the answer;
5. never reveal one member's details to another member.

## Must have

- An agent with at least three tools and a step limit.
- Retrieval over `library_rules.txt` and `library_faq.csv`.
- One human-in-the-loop step that survives a restart (a checkpointer).
- A guardrail for member privacy, with a short red-team test.
- A FastAPI back end and a Streamlit or Gradio front end.
- An evaluation set of at least 8 questions with expected answers, and a score you can rerun.
- Docker Compose for the whole thing, the API key kept out of the image.

## Nice to have

- The library's tools as an MCP server, used by your agent.
- Metrics (questions per topic, answer time, cost per day).
- A daily overdue reminder (n8n or a scheduled job).

## Hand in

A folder with the code, a README (how to run it, the design in one picture, what you would do next),
and your evaluation results.
