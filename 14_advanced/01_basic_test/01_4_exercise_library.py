# EXERCISE - module 01 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: .env + python-dotenv, LangChain's ChatOpenAI, asyncio.gather.
#
# Problem 1 - keys
#   Load OPENAI_API_KEY from the repo's .env with python-dotenv. Print only whether it is set.
#
# Problem 2 - one by one, then all at once
#   A library member asks the four questions in QUESTIONS below.
#   a) Ask them one after another with llm.invoke() and time the total.
#   b) Ask them together with llm.ainvoke() + asyncio.gather() and time the total.
#   Print each answer under its question, then both totals.
#
# Problem 3 - think about it (answer in a comment at the bottom)
#   Which of the four questions could an LLM answer wrongly for OUR library, and why?
#   (Hint: read ../library_case/library_rules.txt.)
#
# Expected output, roughly:
#   OPENAI_API_KEY is set: True
#   Q: How long can I usually keep a library book? -> A: ...
#   ...
#   One by one: 6.8 s    All at once: 1.9 s

import asyncio
import time
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI

QUESTIONS = [
    "How long can I usually keep a library book?",
    "What is an online library catalogue?",
    "Suggest one novel by Jane Austen for a 12-year-old.",
    "Are libraries usually open on Mondays?",
]

# Step 1: load the key - TODO


# Step 2: the model
llm = ChatOpenAI(model="gpt-4o-mini")


# Step 3: one by one
def ask_one_by_one():
    pass   # TODO: invoke() each question, print it, return the seconds taken


# Step 4: all at once
async def ask_all_at_once():
    pass   # TODO: ainvoke() + asyncio.gather(), print each answer, return the seconds taken


# Step 5: run both and compare - TODO

# Problem 3 - your answer:
#
