# EXERCISE - module 11 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: ready-made MCP servers (SQLite, filesystem), a client that
# talks to two servers, a LangGraph agent over MCP tools, an HTTP server with a token.
# Data: ../library_case/ - run ../library_case/create_library_db.py once. Needs Node.js for npx.
#
# Problem 1 - the official SQLite server on library.db
#   Start it from Python (stdio), list its tools, and use read_query to find every loan whose
#   due_date is before 2026-12-05 and that is not returned.
#
# Problem 2 - an overdue report, no LLM
#   With the filesystem server fenced into a reports/ folder next to this script, write
#   reports/overdue_2026-12-05.md: one line per overdue loan (member, book, days late, fine).
#   Fine: $0.50 a day, at most $20.
#
# Problem 3 - let an agent do it
#   Give both servers' tools to a LangGraph agent (as in 11_5) and ask:
#   "Write a short overdue report for today into the reports folder."
#   Compare its file with yours from Problem 2. What did it get wrong, if anything?
#
# Problem 4 - think about it (answer in a comment)
#   Your 10_10 server should be reachable by the branch librarians over HTTP.
#   What changes (transport, token, roles), as in 11_6/11_7?

from pathlib import Path

CASE = Path(__file__).parent.parent / "library_case"
DB = CASE / "library.db"
REPORTS = Path(__file__).parent / "reports"     # git-ignored, like the other demo output

# Problem 1 - TODO: StdioServerParameters(command="uvx", args=["mcp-server-sqlite", "--db-path", str(DB)])
# Problem 2 - TODO
# Problem 3 - TODO
# Problem 4 - your answer:
#
