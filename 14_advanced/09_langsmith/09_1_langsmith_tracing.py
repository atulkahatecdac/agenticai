# Tracing with LangSmith.
#
# With these in .env, every LangChain / LangGraph call is traced automatically:
#   LANGSMITH_TRACING=true
#   LANGSMITH_API_KEY=<your key from smith.langchain.com>
#
# Run this, then open https://smith.langchain.com -> Tracing -> agenticai-09-langsmith-demo

import os

from dotenv import load_dotenv
from langchain_core.tracers.langchain import wait_for_all_tracers
from langchain_openai import ChatOpenAI
from langsmith import traceable

load_dotenv(override=True)
os.environ["LANGSMITH_PROJECT"] = "agenticai-09-langsmith-demo"

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


# 1. Automatic: nothing to add. This call shows up as a trace.
answer = llm.invoke("In one sentence: what is a p-value?")
print("1.", answer.content)


# 2. @traceable: your own function becomes a step in the trace,
#    with the LLM call nested inside it.
@traceable(name="answer_question")
def answer_question(question):
    question = question.strip().rstrip("?") + "?"      # some of our own logic
    return llm.invoke(f"Answer in one sentence: {question}").content


print("2.", answer_question("  what is linear regression"))


# 3. A name, tags and metadata: use them to search and filter in LangSmith.
answer = llm.invoke(
    "In one sentence: what is a confidence interval?",
    config={
        "run_name": "confidence_interval",
        "tags": ["demo"],
        "metadata": {"user_id": "student-1"},
    },
)
print("3.", answer.content)

wait_for_all_tracers()      # traces are sent in the background - wait before exiting
print("\nNow open https://smith.langchain.com -> Tracing -> agenticai-09-langsmith-demo")
