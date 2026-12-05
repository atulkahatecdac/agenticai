# EXERCISE - module 10 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: a FastMCP server, tools, resources (static and templated),
# a prompt template, input validation and roles, testing with the MCP Inspector.
# Data: ../library_case/ - run ../library_case/create_library_db.py once.
#
# Problem 1 - tools
#   search_books(text)        -> books whose title or author contains the text, with copies_available
#   member_loans(member_name) -> the member's open loans and due dates
#
# Problem 2 - resources
#   library://rules           -> the text of library_rules.txt
#   library://branch/{name}   -> how many books that branch has, and how many are on loan
#
# Problem 3 - a prompt
#   overdue_reminder(member_name, book_title) -> a polite text-message reminder, under 160 characters
#
# Problem 4 - roles
#   Read LIBRARY_ROLE from the environment. A "member" may not see other members' phone numbers;
#   a "librarian" may. Add a tool member_phone(member_name) that respects this, and reject
#   empty or very long inputs with a clear error.
#
# Test:  mcp dev 10_10_exercise_library_server.py
# Then try Claude Desktop: "Which Jane Austen books can I borrow today?"

from pathlib import Path
from mcp.server import FastMCP

CASE = Path(__file__).parent.parent / "library_case"
DB = CASE / "library.db"

mcp = FastMCP("WorldReads Library")

# Problem 1 - TODO: @mcp.tool()
# Problem 2 - TODO: @mcp.resource("library://rules") and @mcp.resource("library://branch/{name}")
# Problem 3 - TODO: @mcp.prompt()
# Problem 4 - TODO

if __name__ == "__main__":
    mcp.run()
