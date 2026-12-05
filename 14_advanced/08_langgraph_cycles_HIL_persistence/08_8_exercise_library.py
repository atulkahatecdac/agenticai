# EXERCISE - module 08 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: cycles, human-in-the-loop with interrupt() and Command(resume=...),
# SQLite checkpointing and crash recovery, Send for parallel work, subgraphs.
# Data: ../library_case/library_rules.txt
#
# Problem 1 - a fine waiver with an approval gate
#   Graph: check_request -> (amount <= 10: branch_librarian_decides) |
#                           (amount > 10: interrupt() and ask the chief librarian) -> notify -> END
#   Rule from library_rules.txt: waivers above $10 need the chief librarian's approval.
#   Test both: Emma, $5.50, illness (no pause) and Aiko, $15, family emergency (pauses;
#   resume with "yes" and then, in a second run, with "no").
#
# Problem 2 - survive a crash
#   Use a SQLite checkpointer. Run Aiko's case until it pauses, STOP the program, start it
#   again with the same thread_id and resume it. Print what was saved before you resume.
#
# Problem 3 - ask three branches at once
#   A member wants "Sapiens". Use Send to check London, New York and Tokyo in parallel
#   (a node per branch that reads library.db), then one node that collects the answers:
#   "Not on any shelf - reserve it" or "Available at <branch>".
#
# Problem 4 - try again
#   Add a loop: if the reply to the member is longer than 60 words, send it back to be
#   shortened, at most 2 times.

from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.types import interrupt, Command


class WaiverState(TypedDict):
    pass   # TODO: member, amount, reason, decision


# Problem 1 - TODO
# Problem 2 - TODO: from langgraph.checkpoint.sqlite import SqliteSaver
# Problem 3 - TODO: from langgraph.types import Send
# Problem 4 - TODO
