from typing import TypedDict, Annotated, Literal
import operator

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from langgraph.types import Command

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini")


# ==================================
# SHARED STATE
# ==================================

class TripState(TypedDict):
    request: str
    reports: Annotated[list, operator.add]
    final_plan: str


# ==================================
# SUPERVISOR
# ==================================

def supervisor(state) -> Command[Literal["flights", "hotels", "writer"]]:

    reports = state["reports"]

    if not any("FLIGHTS" in r for r in reports):
        print("Supervisor: Assigning flight search")
        return Command(goto="flights")

    if not any("HOTEL" in r for r in reports):
        print("Supervisor: Assigning hotel search")
        return Command(goto="hotels")

    print("Supervisor: Both tasks completed")
    return Command(goto="writer")


# ==================================
# FLIGHTS SPECIALIST
# ==================================

def flights(state) -> Command[Literal["supervisor"]]:

    print("Flights agent: Searching for flights")

    prompt = f"""
    Suggest a suitable return flight from Mumbai to Singapore.

    Available flights:
    Mumbai -> Singapore: SQ 423, Rs. 21400
    Singapore -> Mumbai: SQ 422, Rs. 20800

    Customer request: {state['request']}
    """

    response = llm.invoke(prompt)

    return Command(
        goto="supervisor",
        update={"reports": ["FLIGHTS: " + response.content]}
    )


# ==================================
# HOTELS SPECIALIST
# ==================================

def hotels(state) -> Command[Literal["supervisor"]]:

    print("Hotels agent: Searching for hotels")

    prompt = f"""
    Suggest a suitable hotel in Singapore.

    Available hotels:
    Marina View: Rs. 9800 per night
    Orchard Stay: Rs. 6400 per night
    Chinatown Inn: Rs. 3900 per night

    Customer request: {state['request']}

    Flight report:
    {state['reports']}
    """

    response = llm.invoke(prompt)

    return Command(
        goto="supervisor",
        update={"reports": ["HOTEL: " + response.content]}
    )


# ==================================
# WRITER
# ==================================

def writer(state):

    print("Writer: Preparing final travel plan")

    prompt = f"""
    Prepare a final travel plan using these reports:

    {state['reports']}

    Include flight details, hotel details and estimated total cost.
    """

    response = llm.invoke(prompt)

    return {"final_plan": response.content}


# ==================================
# MAIN GRAPH
# ==================================

graph = StateGraph(TripState)

graph.add_node("supervisor", supervisor)
graph.add_node("flights", flights)
graph.add_node("hotels", hotels)
graph.add_node("writer", writer)

graph.add_edge(START, "supervisor")
graph.add_edge("writer", END)

app = graph.compile()


# ==================================
# RUN
# ==================================

result = app.invoke({
    "request": "Plan a 3-night Singapore trip. Budget Rs. 60000.",
    "reports": [],
    "final_plan": ""
})

print("\nFINAL TRAVEL PLAN")
print(result["final_plan"])
