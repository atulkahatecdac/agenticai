# ReAct: think, act, look - repeat.
# Each step: the model first writes one sentence saying what it will do and why,
# then calls a tool, then reads the result.
# Two tools: a web search (Tavily) and run_python for the maths.
# Needs TAVILY_API_KEY in .env.

import contextlib
import io
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage, ToolMessage
from langchain_tavily import TavilySearch

load_dotenv(override=True)


# 1. Tool: run a little Python and return what it prints
@tool
def run_python(code: str) -> str:
    """Run Python code and return what it prints. Use print(). Use this for any maths."""
    output = io.StringIO()
    with contextlib.redirect_stdout(output):
        exec(code, {})
    return output.getvalue() or "(nothing was printed - use print())"


# 2. Tool: search the web
web_search = TavilySearch(max_results=3)

tools = {t.name: t for t in [web_search, run_python]}
thinker = ChatOpenAI(model="gpt-4o-mini", temperature=0)          # writes the thought (no tools)
actor = thinker.bind_tools(list(tools.values()))                  # picks the action (with tools)

messages = [
    SystemMessage("Never do maths in your head - use run_python."),
    HumanMessage("Search the web for Japan's current population, then use Python to divide it by 47 "
                 "(the number of prefectures). What is the average population per prefecture?"),
]

# 3. Thought -> Action -> Observation, until the model answers
for step in range(1, 7):                            # step limit
    # Thought: one sentence about what to do next, and why
    thought = thinker.invoke(messages + [HumanMessage("In one sentence: what should you do next, "
                                                      "and why? Don't do it yet.")]).content
    print(f"\n[{step}] Thought: {thought}")
    messages.append(AIMessage(thought))

    # Action: let the model call a tool (or answer, if it is done)
    ai_message = actor.invoke(messages)
    messages.append(ai_message)
    if not ai_message.tool_calls:
        break
    for call in ai_message.tool_calls:
        print(f"[{step}] Action: {call['name']}({call['args']})")
        result = str(tools[call["name"]].invoke(call["args"]))
        print(f"[{step}] Observation: {result[:200]}")       # Observation: what the tool returned
        messages.append(ToolMessage(content=result, tool_call_id=call["id"]))

print("\nANSWER:", ai_message.content)
