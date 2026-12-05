# Sync vs async LLM calls with LangChain and OpenAI.
# Needs OPENAI_API_KEY in the repo's .env (see 01_2).
#
# SYNC  - llm.invoke() waits for each answer, so the five prompts run
#         one after another: total time = the sum of all five.
# ASYNC - llm.ainvoke() + asyncio.gather() sends all five together:
#         total time = roughly the slowest one.

import time
import asyncio
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini")

PROMPTS = [
    "In 2 sentences, what is agentic AI?",
    "In 2 sentences, what is RAG (retrieval-augmented generation)?",
    "In 2 sentences, what is MCP (Model Context Protocol)?",
    "In 2 sentences, what are guardrails in an LLM application?",
    "In 2 sentences, what is an LLM hallucination?",
]


# Step 1: sync - one after another
def run_sync():
    start = time.time()
    for prompt in PROMPTS:
        print(llm.invoke(prompt).content, "\n")
    print(f"Sync total: {time.time() - start:.1f} s\n")


# Step 2: async - all five sent together, results come back in the same order
async def run_async():
    start = time.time()
    results = await asyncio.gather(*(llm.ainvoke(p) for p in PROMPTS))
    for r in results:
        print(r.content, "\n")
    print(f"Async total: {time.time() - start:.1f} s")


# Step 3: run both and compare the totals
run_sync()
asyncio.run(run_async())
