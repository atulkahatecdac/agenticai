# The supervisor pattern.
#
# A supervisor does not do the work itself. It decides which specialist
# works next, reads the report that comes back, and decides when to stop.
#
#   START -> supervisor --> flights_agent --+
#              ^   |                         |
#              |   +--> hotels_agent --------+  (each agent reports back)
#              +-----------------------------+
#              supervisor --FINISH--> writer -> END
#
# Hand-offs use Command: a node returns its state update AND the next node,
# so we don't need add_conditional_edges.
#
# Flight and hotel data are fixed text, so the demo is about the pattern,
# not about search tools.

import operator
import sys
import warnings
from typing import Annotated, Literal, TypedDict

from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from langgraph.types import Command

load_dotenv(override=True)
sys.stdout.reconfigure(encoding="utf-8")   # so the ₹ sign prints on Windows
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

MAX_TURNS = 4

FLIGHT_DATA = """
Mumbai -> Singapore: SQ 423 departs 08:10, ₹21,400 | AI 342 departs 23:45, ₹17,900
Singapore -> Mumbai: SQ 422 departs 19:55, ₹20,800 | AI 343 departs 16:20, ₹18,300
"""

HOTEL_DATA = """
Marina View:   ₹9,800 per night
Orchard Stay:  ₹6,400 per night
Chinatown Inn: ₹3,900 per night
"""


class TripState(TypedDict):
    request: str
    reports: Annotated[list[str], operator.add]   # every agent adds its report
    turns: int
    final_plan: str


# What the supervisor's LLM must return
class Route(BaseModel):
    reason: str
    next: Literal["flights_agent", "hotels_agent", "FINISH"]


router = llm.with_structured_output(Route)


# SUPERVISOR: decides who works next
def supervisor(state) -> Command[Literal["flights_agent", "hotels_agent", "writer"]]:
    if state["turns"] >= MAX_TURNS:              # safety net: never loop forever
        return Command(goto="writer")

    done = [r.split(":")[0] for r in state["reports"]]   # e.g. ["FLIGHTS"]

    prompt = f"""You coordinate a travel team.
flights_agent finds flights. hotels_agent finds a hotel.
Do flights first, so the hotel can use the money that is left.
Choose FINISH when both FLIGHTS and HOTEL reports exist.

Customer request: {state['request']}
Reports received so far: {done or 'none'}

{chr(10).join(state['reports'])}"""

    decision = router.invoke(prompt)
    print(f"\n[supervisor] -> {decision.next}: {decision.reason}")

    if decision.next == "FINISH":
        return Command(goto="writer")
    return Command(goto=decision.next, update={"turns": state["turns"] + 1})


# SPECIALIST 1: flights
def flights_agent(state) -> Command[Literal["supervisor"]]:
    prompt = f"""You are a flights specialist.
Available flights:{FLIGHT_DATA}
Customer request: {state['request']}
A flight departing between 22:00 and 06:00 counts as overnight.
Pick one flight each way that fits the request and give the total price. Be brief."""
    response = llm.invoke(prompt)
    print("[flights_agent] report ready")
    report = "FLIGHTS: " + response.content
    return Command(goto="supervisor", update={"reports": [report]})


# SPECIALIST 2: hotels
def hotels_agent(state) -> Command[Literal["supervisor"]]:
    prompt = f"""You are a hotel specialist.
Available hotels:{HOTEL_DATA}
Customer request: {state['request']}
Reports so far:
{chr(10).join(state['reports'])}
Pick one hotel that fits the budget left after flights. Give the total for all nights. Be brief."""
    response = llm.invoke(prompt)
    print("[hotels_agent] report ready")
    report = "HOTEL: " + response.content
    return Command(goto="supervisor", update={"reports": [report]})


# WRITER: turns the reports into the final answer
def writer(state):
    prompt = f"""Write the final trip plan from these reports:
flights each way, hotel, and total cost against the budget. Be brief.

{chr(10).join(state['reports'])}"""
    response = llm.invoke(prompt)
    return {"final_plan": response.content}


graph = StateGraph(TripState)
graph.add_node("supervisor", supervisor)
graph.add_node("flights_agent", flights_agent)
graph.add_node("hotels_agent", hotels_agent)
graph.add_node("writer", writer)

graph.add_edge(START, "supervisor")
graph.add_edge("writer", END)
# No other edges: every Command(goto=...) is an edge.

app = graph.compile()


result = app.invoke({
    "request": "Plan a 3-night trip from Mumbai to Singapore for one person. "
               "Budget ₹60,000 for flights and hotel. No overnight flights.",
    "reports": [],
    "turns": 0,
    "final_plan": "",
})

print("\nFINAL TRAVEL PLAN")
print(result["final_plan"])
