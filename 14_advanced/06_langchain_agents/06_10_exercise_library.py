# EXERCISE - module 06 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: @tool, Pydantic tool inputs, bind_tools and our own agent loop,
# the SQL toolkit, chaining tools, error messages the model can act on, a step limit.
# Data: ../library_case/ - run ../library_case/create_library_db.py once. Today is 2026-12-05.
#
# Problem 1 - three tools over library.db
#   find_book(title)              -> author, branch, copies_available
#   member_loans(member_name)     -> the member's open loans: title, due_date, renewals
#   fine_for(due_date)            -> the fine today: $0.50 a day late, at most $20 (plain Python)
#   Give find_book a Pydantic input that rejects an empty title.
#
# Problem 2 - an agent loop (max 6 steps) that chains the tools
#   "How much does Emma Clarke owe in fines right now?"
#   Expected chain: member_loans -> fine_for (for each late loan). Expected: $5.50 for Pride and Prejudice.
#   Print every tool call and its result, then the answer.
#
# Problem 3 - mistakes the model can fix
#   If find_book gets a title that isn't in the catalogue, return an error that lists
#   the closest titles, so the model can try again. Test: "Is 'Pride' available?"
#
# Problem 4 - the SQL toolkit
#   Ask SQLDatabaseToolkit's tools (with run_agent from 06_4): "Which books have no copies
#   available, and who has them?" Open the database read-only.

import sqlite3
from datetime import date
from pathlib import Path
from dotenv import load_dotenv
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

DB = Path(__file__).parent.parent / "library_case" / "library.db"
TODAY = date(2026, 12, 5)


@tool
def find_book(title: str) -> str:
    """TODO: write a docstring the model can use."""
    pass   # TODO


@tool
def member_loans(member_name: str) -> str:
    """TODO"""
    pass   # TODO


@tool
def fine_for(due_date: str) -> int:
    """TODO"""
    pass   # TODO


llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
# Problem 2 - TODO: bind_tools + the loop
# Problem 4 - TODO
