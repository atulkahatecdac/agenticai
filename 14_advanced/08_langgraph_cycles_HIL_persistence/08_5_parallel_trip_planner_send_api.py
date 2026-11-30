# Parallel work with the Send API.
#
# We want to research three cities in Japan. Instead of writing three nodes,
# we write ONE node (research_city) and run it three times in parallel,
# each copy with a different city.
#
#   Send()                fan-out: one task per city
#   operator.add reducer  collects the three reports into one list
#   research -> summarize fan-in: summarize runs after all copies finish
#
# Try it: add two more cities to the list at the bottom. The graph does not change.

import operator
from typing import Annotated, TypedDict

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from langgraph.types import Send

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.3)


class TripState(TypedDict):
    cities: list[str]
    reports: Annotated[list[str], operator.add]   # reducer: add lists, don't overwrite
    summary: str


# Fan-out: return one Send per city instead of a single node name
def dispatch_research(state):
    return [Send("research_city", {"city": city}) for city in state["cities"]]


# Runs once per city, in parallel. Its state is just {"city": ...}
def research_city(state):
    city = state["city"]
    print("Researching:", city)
    response = llm.invoke(
        f"Suggest three tourist attractions in {city}, one short line each."
    )
    return {"reports": [f"{city}:\n{response.content}"]}


# Fan-in: runs after every research_city copy has finished
def summarize_trip(state):
    print("Summarizing", len(state["reports"]), "reports")
    reports = "\n\n".join(state["reports"])
    response = llm.invoke(f"Write a short travel summary from these city reports:\n\n{reports}")
    return {"summary": response.content}


graph = StateGraph(TripState)
graph.add_node("research_city", research_city)
graph.add_node("summarize", summarize_trip)

graph.add_conditional_edges(START, dispatch_research, ["research_city"])
graph.add_edge("research_city", "summarize")
graph.add_edge("summarize", END)

app = graph.compile()


result = app.invoke({
    "cities": ["Tokyo", "Kyoto", "Osaka"],
    "reports": [],
    "summary": "",
})

print("\nFINAL TRAVEL SUMMARY")
print(result["summary"])
