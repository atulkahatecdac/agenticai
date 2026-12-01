# A graph with no LLM at all: three steps in a straight line.
#   clean the symbol -> fetch the latest price (Yahoo Finance) -> show it

from typing import TypedDict
import yfinance as yf
from langgraph.graph import StateGraph, START, END


# 1. The state
class StockState(TypedDict):
    symbol: str
    price: str


# 2. Node 1: tidy the symbol ("tcs " -> "TCS.NS" - Indian NSE stocks end in .NS)
def clean_symbol(state):
    return {"symbol": state["symbol"].strip().upper() + ".NS"}


# 3. Node 2: fetch the latest price
def fetch_price(state):
    try:
        price = yf.Ticker(state["symbol"]).fast_info["lastPrice"]
        return {"price": f"Rs {price:.2f}"}
    except Exception:
        return {"price": "not found"}


# 4. Node 3: show it
def show_result(state):
    print(f"{state['symbol']}: {state['price']}")
    return {}


# 5. Build the graph
graph = StateGraph(StockState)
graph.add_node("clean_symbol", clean_symbol)
graph.add_node("fetch_price", fetch_price)
graph.add_node("show_result", show_result)
graph.add_edge(START, "clean_symbol")
graph.add_edge("clean_symbol", "fetch_price")
graph.add_edge("fetch_price", "show_result")
graph.add_edge("show_result", END)
app = graph.compile()

# 6. Run it
symbol = input("Stock symbol (e.g. TCS): ") or "TCS"
app.invoke({"symbol": symbol, "price": ""})
