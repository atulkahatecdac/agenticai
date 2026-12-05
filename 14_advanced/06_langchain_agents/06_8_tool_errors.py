# When tools fail - two defences.
#   1. A brief glitch (a timeout): retry quietly. The model never sees it.
#   2. A bad argument ("wireless mice" instead of "Mouse"): send the error back to the model,
#      with a hint, so it can fix its call and try again.
# The stock service is fake: its first two calls time out, on purpose.

from dotenv import load_dotenv
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_fixed
from langchain_core.messages import HumanMessage, ToolMessage
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

STOCK = {"Laptop": 4, "Mobile": 0, "Keyboard": 12, "Mouse": 25}
calls = {"count": 0}


class Timeout(Exception):
    pass


# Step 1: defence 1 - retry a glitch up to 3 times, 1 second apart
@retry(retry=retry_if_exception_type(Timeout), stop=stop_after_attempt(3), wait=wait_fixed(1))
def fetch_stock(product):
    calls["count"] += 1
    if calls["count"] <= 2:
        print(f"   (stock service timed out - retrying, attempt {calls['count']})")
        raise Timeout()
    return STOCK[product]


# Step 2: defence 2 - check the argument, and explain what's wrong
@tool
def check_stock(product: str) -> str:
    """How many of a product are in stock."""
    if product not in STOCK:
        return f"Error: '{product}' is not a product name. Use exactly one of {list(STOCK)}."
    return f"{fetch_stock(product)} in stock"


# Step 3: defence 2 on its own - what the model gets back after a bad argument
print("A bad call:", check_stock.invoke({"product": "wireless mice"}))

# Step 4: a small agent loop - watch the model fix its call, and defence 1 retry the glitches
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0).bind_tools([check_stock])
messages = [HumanMessage("Do you have wireless mice in stock? Call check_stock with 'wireless mice'.")]
for _ in range(5):                                  # step limit
    ai_message = llm.invoke(messages)
    messages.append(ai_message)
    if not ai_message.tool_calls:
        break
    for call in ai_message.tool_calls:
        result = check_stock.invoke(call["args"])
        print(f"check_stock({call['args']}) -> {result}")
        messages.append(ToolMessage(content=result, tool_call_id=call["id"]))

print("\nANSWER:", ai_message.content)
