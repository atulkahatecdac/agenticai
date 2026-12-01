# Plan-and-execute: write the plan first, then do the steps one by one.
# (ReAct in 06_5 decides one step at a time. Here the whole plan is made up front,
#  so you can read it before anything runs.)
# Each step gets the same two tools as 06_5: web search and run_python.
# Needs TAVILY_API_KEY in .env.

import contextlib
import io
import warnings
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage, ToolMessage
from langchain_tavily import TavilySearch

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


# 1. The same two tools as 06_5
@tool
def run_python(code: str) -> str:
    """Run Python code and return what it prints. Use print(). Use this for any maths."""
    output = io.StringIO()
    with contextlib.redirect_stdout(output):
        exec(code, {})
    return output.getvalue() or "(nothing was printed - use print())"

tools = {t.name: t for t in [TavilySearch(max_results=3), run_python]}
doer = llm.bind_tools(list(tools.values()))


# 2. Do ONE step with the tools, and return its result
def do_step(step, findings):
    messages = [HumanMessage(f"Findings so far: {findings}\nDo ONLY this step: {step}")]
    for _ in range(4):                              # step limit
        ai_message = doer.invoke(messages)
        messages.append(ai_message)
        if not ai_message.tool_calls:
            return ai_message.content
        for call in ai_message.tool_calls:
            print(f"   tool: {call['name']}")
            messages.append(ToolMessage(content=str(tools[call["name"]].invoke(call["args"])),
                                        tool_call_id=call["id"]))
    return "Stopped: step limit."


# 3. Make the plan (a list of steps, not free text)
class Plan(BaseModel):
    steps: list[str]

question = ("Find Japan's current population and its number of prefectures, work out the average "
            "population per prefecture, and say whether it is above or below 2 million.")
plan = llm.with_structured_output(Plan).invoke(
    f"Break this question into at most 4 short steps:\n{question}").steps
print("PLAN:")
for number, step in enumerate(plan, 1):
    print(f"  {number}. {step}")

# 4. Do the steps in order
findings = []
for step in plan:
    print("\nDOING:", step)
    result = do_step(step, findings)
    print("RESULT:", result[:200])
    findings.append(f"{step}: {result}")

# 5. Write the final answer from what the steps found
answer = llm.invoke(f"Question: {question}\nFindings: {findings}\nGive the final answer in 2 sentences.")
print("\nANSWER:", answer.content)
