# EXERCISE - module 07 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: a TypedDict state, nodes, edges, conditional edges,
# a classifier + specialist nodes, a state machine with a retry loop, streaming, testing a node.
# Data: ../library_case/library_rules.txt
#
# Problem 1 - a routing graph
#   classify -> one of: renew, fine, lost, other -> END
#   Each specialist answers in 2 sentences using only ITS part of library_rules.txt.
#   "other" gives a fixed reply without calling the LLM.
#   Run it on the three messages in MESSAGES and print the topic and the reply.
#
# Problem 2 - a book's life as a state machine (no LLM)
#   States: on_shelf -> on_loan -> (renew, at most 2 times) -> returned
#                                -> overdue -> returned | lost
#   Drive it with a list of events, e.g. ["borrow", "renew", "renew", "renew", "return"].
#   The third "renew" must be refused. Print each state change.
#
# Problem 3 - stream it
#   Stream Problem 1's graph with stream_mode="updates" and print each node as it finishes.
#
# Problem 4 - a test without an API key
#   Pass the LLM into classify, and write one test with FakeListChatModel that checks
#   an unexpected label ("Billing") falls back to "other".

from typing import TypedDict
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END

load_dotenv(override=True)
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

MESSAGES = ["Can I keep Persuasion two more weeks?",
            "I owe $5.50 - can that be waived? I was in hospital.",
            "Is there Wi-Fi at the Tokyo branch?"]


class LibraryState(TypedDict):
    pass   # TODO: message, topic, reply


# Problem 1 - TODO: nodes, graph, run
# Problem 2 - TODO: a second graph (BookState) with a retry-style loop and two end states
# Problem 3 - TODO
# Problem 4 - TODO
