# Plan-and-execute: write the plan first, then do the steps one by one.
# (ReAct in 06_6 decides one step at a time. Here the whole plan is made up front,
#  so you can read it before anything runs.)
# Each step gets the same two built-in tools as 06_6: web search and Python.
# Needs TAVILY_API_KEY in .env.

from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, ToolMessage
from langchain_tavily import TavilySearch
from langchain_experimental.tools import PythonAstREPLTool

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


# Step 1: the same two tools as 06_6
tools = {t.name: t for t in [TavilySearch(max_results=3), PythonAstREPLTool()]}
doer = llm.bind_tools(list(tools.values()))


# Step 2: do ONE step with the tools, and return its result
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


# Step 3: make the plan (a list of steps, not free text)
class Plan(BaseModel):
    steps: list[str]

question = ("Find the price in India of a Logitech M331 wireless mouse and of a Logitech K120 keyboard, "
            "add them up, and say whether the pair costs more or less than Rs 2,000.")
plan = llm.with_structured_output(Plan, method="function_calling").invoke(
    f"Break this question into at most 4 short steps:\n{question}").steps
print("PLAN:")
for number, step in enumerate(plan, 1):
    print(f"  {number}. {step}")

# Step 4: do the steps in order
findings = []
for step in plan:
    print("\nDOING:", step)
    result = do_step(step, findings)
    print("RESULT:", result[:200])
    findings.append(f"{step}: {result}")

# Step 5: write the final answer from what the steps found
answer = llm.invoke(f"Question: {question}\nFindings: {findings}\nGive the final answer in 2 sentences.")
print("\nANSWER:", answer.content)
