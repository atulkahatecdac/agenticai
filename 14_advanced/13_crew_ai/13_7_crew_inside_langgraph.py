# A CrewAI crew inside a LangGraph graph.
# LangGraph handles the control: route the request, check the result, retry once.
# A two-agent crew does the teamwork inside one node.
#
#   triage -> crew -> quality check -> (retry crew once, or finish)
#        \-> polite no (not a merchandising request)

from typing import TypedDict
from dotenv import load_dotenv
from crewai import Agent, Task, Crew
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# 1. The crew: a trend analyst, then a copywriter
analyst = Agent(role="Retail Trend Analyst", goal="Spot rising product categories",
                backstory="You read sales trends and explain them plainly.", llm="gpt-4o-mini")
writer = Agent(role="Merchandising Copywriter", goal="Write a short weekly merchandising brief",
               backstory="You write crisp briefs store teams can act on.", llm="gpt-4o-mini")
trends = Task(description="Request: {request}\nList the 3 most important trends, one line each.",
              expected_output="3 numbered lines", agent=analyst)
brief = Task(description="Write the brief: exactly 3 bullet points starting with '- ', "
                         "under 90 words in total. {feedback}",
             expected_output="3 bullet points", agent=writer, context=[trends])
crew = Crew(agents=[analyst, writer], tasks=[trends, brief])


# 2. The graph's shared state
class MerchState(TypedDict):
    request: str
    route: str
    draft: str
    feedback: str
    attempts: int


# 3. Node: is this a merchandising request at all?
def triage(state):
    answer = llm.invoke("Is this a request for retail merchandising advice? Answer yes or no.\n"
                        + state["request"]).content.lower()
    return {"route": "crew" if answer.startswith("yes") else "no"}


# 4. Node: the whole crew runs inside this one function
def run_crew(state):
    result = crew.kickoff(inputs={"request": state["request"], "feedback": state["feedback"]})
    return {"draft": result.raw, "attempts": state["attempts"] + 1}


# 5. Node: plain-code quality check - 3 bullets, not too long
def quality_check(state):
    bullets = [line for line in state["draft"].splitlines() if line.strip().startswith("-")]
    words = len(state["draft"].split())
    print(f"[quality_check] {len(bullets)} bullets, {words} words")
    if len(bullets) == 3 and words <= 110:
        return {"feedback": ""}
    return {"feedback": f"Your last draft had {len(bullets)} bullets and {words} words. Fix that."}


# 6. Node: politely say no
def say_no(state):
    return {"draft": "This assistant only handles merchandising requests."}


# 7. Build the graph
graph = StateGraph(MerchState)
graph.add_node("triage", triage)
graph.add_node("run_crew", run_crew)
graph.add_node("quality_check", quality_check)
graph.add_node("say_no", say_no)
graph.add_edge(START, "triage")
graph.add_conditional_edges("triage", lambda s: s["route"], {"crew": "run_crew", "no": "say_no"})
graph.add_edge("run_crew", "quality_check")
graph.add_conditional_edges("quality_check",
                            lambda s: "run_crew" if s["feedback"] and s["attempts"] < 2 else END)
graph.add_edge("say_no", END)
app = graph.compile()

# 8. Two requests: one for the crew, one it should refuse
for request in ["Our online fashion store's summer sale starts next week in India. What should we promote?",
                "Write me a poem about the sea."]:
    result = app.invoke({"request": request, "route": "", "draft": "", "feedback": "", "attempts": 0})
    print(f"\nREQUEST: {request}\nCREW RUNS: {result['attempts']}\n{result['draft']}\n")
