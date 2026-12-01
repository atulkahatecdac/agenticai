# Plan -> do one step -> re-plan.
# A support agent handles a refund case. It writes a plan first, then does one
# step at a time with tools. After every step it looks at the plan again.
# Surprise: the order lookup shows the refund was ALREADY paid - so the plan
# must change (no second refund), instead of ploughing on.

import warnings
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_core.messages import HumanMessage, ToolMessage
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)      # does the steps
planner = ChatOpenAI(model="gpt-4o", temperature=0)    # plans and re-plans (a stronger model)


# 1. Three tools (fixed sample data)
@tool
def look_up_order(order_id: str) -> str:
    """Look up an order's status and payment history."""
    return f"{order_id}: blender, $89, delivered damaged. Refund of $89 ALREADY PAID on 3 Dec."

@tool
def issue_refund(order_id: str, amount: float) -> str:
    """Pay a refund to the customer."""
    return f"Refund of ${amount} paid for {order_id}."

@tool
def send_email(to: str, text: str) -> str:
    """Send an email to the customer."""
    return f"Email sent to {to}."

tools = {t.name: t for t in [look_up_order, issue_refund, send_email]}
doer = llm.bind_tools(list(tools.values()))


# 2. The planner always returns the steps still to do (an empty list = finished)
class Plan(BaseModel):
    steps: list[str]


# 3. Do one step: let the model call tools until the step is done.
#    The note records which tools really ran, so the planner can't be fooled.
def do_step(step, notes):
    messages = [HumanMessage(f"Notes so far: {notes}\nDo ONLY this step: {step}")]
    used = []
    reply = doer.invoke(messages)
    while reply.tool_calls:
        messages.append(reply)
        for call in reply.tool_calls:
            print(f"   tool: {call['name']}")
            used.append(call["name"])
            messages.append(ToolMessage(str(tools[call["name"]].invoke(call["args"])), tool_call_id=call["id"]))
        reply = doer.invoke(messages)
    return f"{step} | tools used: {used or 'none'} | result: {reply.content}"


# 4. Make the first plan
case = ("Customer priya@example.com says order ORD-7781 (a blender) arrived damaged and wants "
        "her money back. Look up the order, refund her if needed, and email her the outcome.")
plan = planner.with_structured_output(Plan).invoke(
    f"Plan this support case in 3-4 steps, one short plain sentence each:\n{case}").steps
print("PLAN:", plan)

# 5. Do a step, then re-plan - until no steps are left (at most 6 steps)
notes = []
for _ in range(6):
    if not plan:
        break
    print("\nDOING:", plan[0])
    notes.append(do_step(plan[0], notes))
    plan = planner.with_structured_output(Plan).invoke(
        f"Case: {case}\nSteps still planned: {plan[1:]}\nDone so far: {notes}\n"
        "Return only the steps still needed, one short plain sentence each. Drop any step the results "
        "show is no longer needed. Return an empty list only when the customer has been emailed."
    ).steps
    print("NEW PLAN:", plan)

print("\nFINISHED.")
