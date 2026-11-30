# Tracing a LangGraph agent.
#
# The agent has one tool. To answer, it calls the LLM, then the tool (twice),
# then the LLM again. LangSmith records every one of those steps automatically.
#
# Run this, then open the trace in LangSmith and click through the tree:
#   LangGraph -> agent -> tools -> agent ...
# Each step shows its input, output, tokens and time.

import os

from dotenv import load_dotenv
from langchain_core.tools import tool
from langchain_core.tracers.langchain import wait_for_all_tracers
from langchain_openai import ChatOpenAI
from langgraph.prebuilt import create_react_agent

load_dotenv(override=True)
os.environ["LANGSMITH_PROJECT"] = "agenticai-09-langsmith-demo"


@tool
def get_population(country: str) -> str:
    """Return the population of a country."""
    populations = {"japan": "123 million", "france": "68 million", "india": "1.44 billion"}
    return populations.get(country.lower(), "unknown")


llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
agent = create_react_agent(llm, [get_population])     # a ready-made LangGraph agent

result = agent.invoke(
    {"messages": [("user", "Which has more people, Japan or France, and by how much?")]}
)
print("Answer:", result["messages"][-1].content)

wait_for_all_tracers()
print("\nNow open https://smith.langchain.com -> Tracing -> agenticai-09-langsmith-demo")
print("and click the newest 'LangGraph' run to see every step.")
