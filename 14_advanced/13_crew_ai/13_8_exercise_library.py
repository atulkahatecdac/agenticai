# EXERCISE - module 13 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: agents and tasks, passing one task's output on with context,
# tools for agents, knowledge sources, output_pydantic, a Flow that decides when a crew runs.
# Data: ../library_case/ - run ../library_case/create_library_db.py once.
#
# Problem 1 - a two-agent crew
#   Catalogue Clerk: has a tool that reads library.db (member loans, book availability).
#   Reply Writer: writes the reply to the member, using the clerk's findings (context=[...]).
#   Request: "Hi, this is Aiko Tanaka. Can I renew Sapiens once more?"
#   (She has already renewed it twice - the reply must say no and offer the alternative.)
#
# Problem 2 - the rules as knowledge
#   Give the Reply Writer library_rules.txt as a knowledge source instead of pasting it
#   into the task description. Does the answer change?
#
# Problem 3 - a decision your code can use
#   Make the last task return a Pydantic RenewalDecision: member, book, allowed (bool),
#   reason, next_step. Print decision.allowed.
#
# Problem 4 - only call the crew when needed
#   A Flow: if the message is about opening hours, answer from a fixed dict (no crew);
#   otherwise kick off the crew.

from pathlib import Path
from dotenv import load_dotenv
from pydantic import BaseModel

load_dotenv(override=True)

CASE = Path(__file__).parent.parent / "library_case"
DB = CASE / "library.db"


class RenewalDecision(BaseModel):
    pass   # TODO


# Problem 1 - TODO: from crewai import Agent, Task, Crew
# Problem 2 - TODO: from crewai.knowledge.source.text_file_knowledge_source import TextFileKnowledgeSource
# Problem 3 - TODO
# Problem 4 - TODO: from crewai.flow.flow import Flow, start, router, listen
