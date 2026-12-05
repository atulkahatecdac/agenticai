# EXERCISE - module 05 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: LCEL (prompt | llm | parser), prompt templates, output parsers,
# memory (RunnableWithMessageHistory), loaders, splitters, a RAG chain, multi-query retrieval.
# Data: ../library_case/library_rules.txt
#
# Problem 1 - a RAG chain over the rules
#   Load library_rules.txt (TextLoader), split it, store the chunks (FAISS or Chroma) and build
#   one LCEL chain: retriever -> prompt -> llm -> StrOutputParser.
#   "Answer only from the rules; otherwise say you don't know."
#   Ask: "My daughter has a child card. What happens if she returns a book a week late?"
#
# Problem 2 - a chat that remembers
#   Wrap the chain with RunnableWithMessageHistory (in-memory is fine). Ask, in order:
#     "I'm Emma. Can I renew a book that someone has reserved?"
#     "And how long is a reserved book kept?"
#     "What was my name?"
#
# Problem 3 - single vs multi-query
#   For "kid's book late, do I pay?", print the chunks a plain retriever (k=2) finds and the
#   chunks MultiQueryRetriever finds. Did the extra rewordings help?
#
# Problem 4 - a checked answer
#   Use PydanticOutputParser to return {"allowed": bool, "reason": str, "rule": str}
#   for "Can a student borrow 5 books at once?"

from pathlib import Path
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

RULES_PATH = Path(__file__).parent.parent / "library_case" / "library_rules.txt"
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# Problem 1 - TODO: load, split, store, retriever, chain
# Problem 2 - TODO: RunnableWithMessageHistory
# Problem 3 - TODO: as_retriever(k=2) vs MultiQueryRetriever.from_llm(...)
# Problem 4 - TODO: a Pydantic class + PydanticOutputParser
