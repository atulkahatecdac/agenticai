# ReAct: think, act, look - repeat.
# Each step: the model first writes one sentence saying what it will do and why,
# then calls a tool, then reads the result.
# Two built-in tools: a web search (Tavily) and a Python REPL for the maths.
# Needs TAVILY_API_KEY in .env.

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage, ToolMessage
from langchain_tavily import TavilySearch
from langchain_experimental.tools import PythonAstREPLTool

load_dotenv(override=True)


# Step 1: the two tools - web search, and Python for the maths
tools = {t.name: t for t in [TavilySearch(max_results=3), PythonAstREPLTool()]}
thinker = ChatOpenAI(model="gpt-4o-mini", temperature=0)          # writes the thought (no tools)
actor = thinker.bind_tools(list(tools.values()))                  # picks the action (with tools)

messages = [
    SystemMessage("Never do maths in your head - use python_repl_ast."),
    HumanMessage("Search the web for the price of a Logitech M331 wireless mouse in India, in rupees. "
                 "Then use Python to work out how many of them cost the same as our Rs 65,000 laptop."),
]

# Step 2: Thought -> Action -> Observation, until the model answers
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
