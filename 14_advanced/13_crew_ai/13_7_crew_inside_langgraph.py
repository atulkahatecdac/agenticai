# 13_7 - A CrewAI crew inside a LangGraph graph.
# The crew writes the reply. LangGraph checks it against the shop's house rules
# (in plain code) and sends it back to the crew once if a rule is broken.
#
#   run_crew -> check -> (back to run_crew once, or finish)

from typing import TypedDict
from dotenv import load_dotenv
from crewai import Agent, Task, Crew
from langgraph.graph import StateGraph, START, END

load_dotenv(override=True)

FACTS = ("Asha Rao's mouse (order 102) was delivered on 20 November 2026 and has stopped working. "
         "Today is 4 December 2026. The 7-day return period is over, but the 6-month warranty is valid: "
         "she should reply with a photo of the mouse, and a replacement ships within 3 working days.")

# Step 1 - The crew: one writer (the house rules are NOT in its prompt - the check knows them)
writer = Agent(role="Reply Writer", goal="Write friendly replies to customers",
               backstory="You work for a small electronics shop.", llm="gpt-4o-mini")
task = Task(description="Facts: {facts}\nWrite a reply to the customer. {feedback}",
            expected_output="The reply", agent=writer)
crew = Crew(agents=[writer], tasks=[task])


# Step 2 - The graph's shared state
class ReplyState(TypedDict):
    reply: str
    feedback: str
    crew_runs: int


# Step 3 - Node: the whole crew runs inside this one function
def run_crew(state):
    result = crew.kickoff(inputs={"facts": FACTS, "feedback": state["feedback"]})
    return {"reply": result.raw, "crew_runs": state["crew_runs"] + 1}


# Step 4 - Node: the house rules, checked in plain code
def check(state):
    words = len(state["reply"].split())
    signed = state["reply"].strip().endswith("The Shop Team")
    print(f"[check] crew run {state['crew_runs']}: {words} words, signed 'The Shop Team': {signed}")
    if words <= 80 and signed:
        return {"feedback": ""}
    return {"feedback": f"Your last reply had {words} words and signed={signed}. "
                        "Keep it under 80 words and end it with exactly: The Shop Team"}


# Step 5 - Build the graph: after the check, go back to the crew (at most 2 runs) or finish
graph = StateGraph(ReplyState)
graph.add_node("run_crew", run_crew)
graph.add_node("check", check)
graph.add_edge(START, "run_crew")
graph.add_edge("run_crew", "check")
graph.add_conditional_edges("check", lambda s: "run_crew" if s["feedback"] and s["crew_runs"] < 2 else END)
app = graph.compile()

# Step 6 - Run it
result = app.invoke({"reply": "", "feedback": "", "crew_runs": 0})
print(f"\nCREW RUNS: {result['crew_runs']}\n{result['reply']}")
