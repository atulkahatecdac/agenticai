# EXERCISE - module 14 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: plain RAG and its failures, RAGAS, Self-RAG (check, then search
# again), Corrective RAG (grade what was found, fall back), HyDE / multi-query, GraphRAG, multi-hop.
# Data: ../library_case/library_rules.txt and library.db
#
# Problem 1 - where plain RAG fails
#   Store the rules one sentence per chunk and retrieve ONE chunk (k=1). Ask:
#   "My daughter has a child card and returned a book 30 days late - what does she pay?"
#   The right answer needs two sentences (the fine rule and the child rule). Show the wrong answer.
#
# Problem 2 - Self-RAG
#   After answering, ask a checker LLM: "Is anything missing to answer this fully?" If yes,
#   search again with the missing fact and answer again. Print both answers.
#
# Problem 3 - Corrective RAG
#   Grade each retrieved chunk as relevant / not relevant. If none is relevant (try
#   "Does the library have a cafe?"), say "Not in our rules" instead of guessing.
#
# Problem 4 - GraphRAG, two hops
#   Build a networkx graph from library.db: member -BORROWED-> book -WRITTEN_BY-> author,
#   book -KEPT_AT-> branch. Answer by walking the graph:
#   "Which other book by the author of Emma's overdue book is on the shelf, and where?"
#   Print the path you walked (node -> edge -> node ...) as well as the answer.
#
# Bonus - score Problem 1 and Problem 2 with RAGAS (faithfulness, context recall).

from pathlib import Path

CASE = Path(__file__).parent.parent / "library_case"
RULES = (CASE / "library_rules.txt").read_text(encoding="utf-8")
DB = CASE / "library.db"

# Problem 1 - TODO
# Problem 2 - TODO
# Problem 3 - TODO
# Problem 4 - TODO: import networkx as nx
