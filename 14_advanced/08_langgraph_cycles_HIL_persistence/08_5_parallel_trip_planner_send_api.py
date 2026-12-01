import operator
from typing import TypedDict, Annotated

from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from langgraph.types import Send

from dotenv import load_dotenv

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini")


# State
class TripState(TypedDict):
    cities: list
    reports: Annotated[list, operator.add]
    summary: str


# NODE 1: Research one city
def research_city(state):

    city = state["city"]

    print("Researching:", city)

    response = llm.invoke(
        f"Suggest three tourist attractions in {city}."
    )

    return {"reports": [f"{city}: {response.content}"]}


# NODE 2: Summarize all reports
def summarize(state):

    reports = "\n".join(state["reports"])

    response = llm.invoke(
        f"Summarize these travel reports:\n{reports}"
    )

    return {"summary": response.content}


# Send one task for each city
def dispatch(state):

    return [
        Send("research", {"city": city})
        for city in state["cities"]
    ]


# BUILD GRAPH
graph = StateGraph(TripState)

graph.add_node("research", research_city)
graph.add_node("summarize", summarize)

graph.add_conditional_edges(START, dispatch)

graph.add_edge("research", "summarize")
graph.add_edge("summarize", END)

app = graph.compile()


# RUN
result = app.invoke({
    "cities": ["Tokyo", "Kyoto", "Osaka"],
    "reports": [],
    "summary": ""
})

print("\nFINAL TRAVEL SUMMARY")
print(result["summary"])
