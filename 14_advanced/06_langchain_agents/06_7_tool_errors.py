# When tools fail - two defences.
#   1. A brief glitch (a timeout): try again quietly. The model never sees it.
#   2. A bad argument ("euros" instead of "EUR"): send the error back to the model,
#      with a hint, so it can fix its call and try again.
# The exchange-rate service is fake: its first two calls time out, on purpose.

from dotenv import load_dotenv
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_fixed
from langchain_core.messages import HumanMessage, ToolMessage
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

RATES = {"USD": 1.0, "INR": 88.2, "EUR": 0.86, "GBP": 0.75, "JPY": 151.0}
calls = {"count": 0}


class Timeout(Exception):
    pass


# 1. Defence 1: retry a glitch up to 3 times, 1 second apart
@retry(retry=retry_if_exception_type(Timeout), stop=stop_after_attempt(3), wait=wait_fixed(1))
def fetch_rate(code):
    calls["count"] += 1
    if calls["count"] <= 2:
        print(f"   (rate service timed out - retrying, attempt {calls['count']})")
        raise Timeout()
    return RATES[code]


# 2. Defence 2: check the arguments, and explain what's wrong
@tool
def convert_currency(amount: float, from_code: str, to_code: str) -> str:
    """Convert money between currencies. Codes must be USD, INR, EUR, GBP or JPY."""
    for code in (from_code, to_code):
        if code not in RATES:
            return f"Error: '{code}' is not a currency code. Use one of {list(RATES)} (e.g. rupees -> INR)."
    result = amount / fetch_rate(from_code) * RATES[to_code]
    return f"{amount} {from_code} = {result:,.2f} {to_code}"


# 3. Defence 2 on its own: what the model gets back after a bad argument
print("A bad call:", convert_currency.invoke({"amount": 120, "from_code": "euros", "to_code": "rupees"}))

# 4. A small agent loop - watch defence 1 retry the glitches
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0).bind_tools([convert_currency])
messages = [HumanMessage("A jacket costs 120 euros. How much is that in rupees?")]
for _ in range(5):                                  # step limit
    ai_message = llm.invoke(messages)
    messages.append(ai_message)
    if not ai_message.tool_calls:
        break
    for call in ai_message.tool_calls:
        result = convert_currency.invoke(call["args"])
        print(f"convert_currency({call['args']}) -> {result}")
        messages.append(ToolMessage(content=result, tool_call_id=call["id"]))

print("\nANSWER:", ai_message.content)
