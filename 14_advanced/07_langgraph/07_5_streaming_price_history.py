# Watching a graph while it runs (streaming).
#   fetch one year of prices (Yahoo Finance) -> the LLM writes a short summary
# Two ways to stream:
#   1. stream_mode="updates"  - one message each time a step finishes
#   2. stream_mode="messages" - the LLM's words, as it writes them

from typing import TypedDict
import yfinance as yf
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.3)


# 1. The state
class PriceState(TypedDict):
    symbol: str
    prices: str
    summary: str


# 2. Node 1: the closing price at the start of each month, for one year
def fetch_prices(state):
    history = yf.Ticker(state["symbol"]).history(period="1y", interval="1mo")
    prices = ", ".join(f"{day:%b}: {close:.0f}" for day, close in history["Close"].items())
    return {"prices": prices}


# 3. Node 2: the LLM describes the trend
def summarise(state):
    reply = llm.invoke(f"In 3 sentences, describe this one-year price trend for {state['symbol']} "
                       f"(monthly closing prices in Rs): {state['prices']}")
    return {"summary": reply.content}


# 4. Build the graph
graph = StateGraph(PriceState)
graph.add_node("fetch_prices", fetch_prices)
graph.add_node("summarise", summarise)
graph.add_edge(START, "fetch_prices")
graph.add_edge("fetch_prices", "summarise")
graph.add_edge("summarise", END)
app = graph.compile()

start = {"symbol": "INFY.NS", "prices": "", "summary": ""}

# 5. Stream step by step: print each step's update as soon as it is done
print("--- 1. One update per step ---")
for update in app.stream(start, stream_mode="updates"):
    for step, changes in update.items():
        print(f"[{step} finished]", changes)

# 6. Stream word by word: print the LLM's reply as it is written
print("\n--- 2. The LLM's words, live ---")
for chunk, info in app.stream(start, stream_mode="messages"):
    if info["langgraph_node"] == "summarise":
        print(chunk.content, end="", flush=True)
print()
