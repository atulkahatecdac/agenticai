# EXERCISE - module 09 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: LangSmith tracing (@traceable, LangGraph runs), datasets,
# evaluate() with a rule and an LLM judge, comparing two versions, human feedback.
# Needs LANGSMITH_TRACING=true and LANGSMITH_API_KEY in .env. Data: ../library_case/
#
# Problem 1 - trace it
#   Build a small "library assistant": find_member -> load_rules -> answer (a LangGraph graph,
#   or three @traceable functions). Send Emma's question through it and find the trace in
#   LangSmith. Which step took the longest? How many tokens did the answer use?
#
# Problem 2 - a dataset
#   Create the dataset "library-assistant-eval" with these 5 examples (inputs -> expected):
#     "How long can I keep a book?"                      -> 14 days
#     "My son has a child card. Does he pay late fines?" -> No
#     "I lost Sapiens. What do I pay?"                    -> $18 + $5
#     "Is the New York branch open on Monday?"            -> No, closed on Mondays
#     "Can I renew a book three times?"                   -> No, twice
#
# Problem 3 - score it
#   Run evaluate() with two scorers: a rule (the answer is under 50 words) and an LLM judge
#   (does the answer agree with the expected one?). Which example fails?
#
# Problem 4 - a deliberate bug, then the fix
#   v1 forgets the "Child members pay no fines" sentence when loading the rules; v2 doesn't.
#   Compare v1 and v2 on the dataset in LangSmith's experiment view.

from dotenv import load_dotenv
from langsmith import Client, traceable

load_dotenv(override=True)
client = Client()

# Problem 1 - TODO
# Problem 2 - TODO: client.create_dataset(...), client.create_examples(...)
# Problem 3 - TODO: from langsmith import evaluate
# Problem 4 - TODO
