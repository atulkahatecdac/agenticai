# EXERCISE - module 03 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: personas, zero/few-shot, chain-of-thought,
# structured output with Pydantic, function calling, counting tokens.
# Data: ../library_case/ - run ../library_case/create_library_db.py once. Today is 5 Dec 2026.
#
# Problem 1 - sort the messages
#   Label each message in MESSAGES as renew, fine, lost, reserve or other.
#   Compare zero-shot with few-shot (write 4 solved examples of your own). Print both scores.
#   House rule to teach with examples: a member who CAN'T find a book at home -> lost,
#   but a member who can't find a book ON THE SHELF -> reserve.
#
# Problem 2 - pull out the facts
#   From EMAIL, extract a Pydantic object: member_name, book_title, days_late (int),
#   wants (one of "waiver", "renewal", "refund"). Print it.
#
# Problem 3 - route with function calling
#   Describe two functions to the model: renew_loan(member_id, book_title) and
#   pay_fine(member_id, amount). For each message in ROUTE_ME, print which function the model
#   picks and its arguments (do not actually renew or charge anything).
#
# Problem 4 - tokens
#   How many tokens is library_rules.txt? What would sending it with 1,000 questions a day
#   cost on gpt-4o-mini (input $0.15 per million tokens)?

from pathlib import Path
from dotenv import load_dotenv
from openai import OpenAI
from pydantic import BaseModel

load_dotenv(override=True)
client = OpenAI()
RULES = (Path(__file__).parent.parent / "library_case" / "library_rules.txt").read_text(encoding="utf-8")

MESSAGES = [
    ("Can I keep The Old Man and the Sea for two more weeks?", "renew"),
    ("I've looked everywhere at home, Sapiens is gone.", "lost"),
    ("Persuasion isn't on the shelf in London, can I get the next copy?", "reserve"),
    ("Why do I owe $5.50?", "fine"),
    ("Do you have parking at the New York branch?", "other"),
]

EMAIL = """Dear librarian, this is Emma Clarke. I returned Pride and Prejudice 11 days late because
I was in hospital. Could you please waive the fine? Thank you."""

ROUTE_ME = ["Please renew Persuasion for me, member 1.", "Member 2 here - I'd like to pay my $2.50 fine."]


# Problem 1
def label(message, examples):
    pass   # TODO: zero-shot when examples is empty, few-shot otherwise


# Problem 2
class FineRequest(BaseModel):
    pass   # TODO: the four fields


# Problem 3 - TODO: the two function schemas and the routing loop

# Problem 4 - TODO: tiktoken
