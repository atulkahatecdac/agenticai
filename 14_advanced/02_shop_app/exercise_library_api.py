# EXERCISE - module 02 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: FastAPI + Pydantic, status codes, async LLM calls,
# streaming (SSE), file upload, and a Streamlit or Gradio front end.
# Data: ../library_case/ - run ../library_case/create_library_db.py once.
#
# Problem 1 - a members endpoint (no LLM)
#   GET /members/{member_id}/loans returns the member's open loans (title, due_date) from library.db.
#   Unknown member -> 404 with {"detail": "No member 99"}.
#
# Problem 2 - an LLM endpoint
#   POST /ask  body {"member_id": 1, "question": "Can I renew Pride and Prejudice?"}
#   Put the library rules (library_rules.txt) and the member's open loans into the prompt.
#   Reply with {"reply": "..."}. An empty question must give 422 (Pydantic, not your own if).
#
# Problem 3 - streaming
#   POST /ask/stream: the same answer, sent piece by piece as Server-Sent Events.
#
# Problem 4 - a front end (pick ONE)
#   Streamlit: a chat page that shows /ask/stream word by word.
#   Gradio: a page with a member-id number box and a question box, Markdown output.
#
# Run:  uvicorn exercise_library_api:app --reload   ->  http://127.0.0.1:8000/docs
# Check: Emma (member 1) asking "Can I renew Pride and Prejudice?" should hear that it is overdue.

import sqlite3
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from openai import AsyncOpenAI
from pydantic import BaseModel

load_dotenv(override=True)

CASE = Path(__file__).parent.parent / "library_case"
RULES = (CASE / "library_rules.txt").read_text(encoding="utf-8")
DB = CASE / "library.db"

app = FastAPI(title="WorldReads Library assistant")
client = AsyncOpenAI()


class AskRequest(BaseModel):
    pass   # TODO: member_id and question (question must not be empty)


@app.get("/members/{member_id}/loans")
def member_loans(member_id: int):
    pass   # TODO: Problem 1 (raise HTTPException(status_code=404, ...) for an unknown member)


# TODO: Problem 2 - POST /ask
# TODO: Problem 3 - POST /ask/stream
# TODO: Problem 4 - a separate file: library_streamlit.py or library_gradio.py
