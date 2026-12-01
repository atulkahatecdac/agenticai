# A graph that chooses its own path.
#   fetch the latest headlines -> is the news good or bad? -> two different endings
# Good news: why an investor might buy. Bad news: what to look at instead.
# LangGraph Studio also opens this graph (see langgraph.json).

import urllib.parse
import urllib.request
import warnings
import xml.etree.ElementTree as ET
from typing import TypedDict, Literal
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.3)


# 1. The state
class NewsState(TypedDict):
    stock: str
    headlines: str
    sentiment: str
    result: str


# 2. Node 1: the latest 5 headlines from Google News (free, no key)
def fetch_news(state):
    query = urllib.parse.urlencode({"q": f"{state['stock']} share", "hl": "en-IN", "gl": "IN", "ceid": "IN:en"})
    with urllib.request.urlopen(f"https://news.google.com/rss/search?{query}", timeout=15) as response:
        items = ET.fromstring(response.read()).findall("./channel/item")[:5]
    headlines = "\n".join("- " + item.findtext("title") for item in items)
    print("Headlines:\n" + headlines)
    return {"headlines": headlines}


# 3. Node 2: good or bad? (the answer must be exactly one of the two words)
class Sentiment(BaseModel):
    sentiment: Literal["positive", "negative"]

def classify(state):
    answer = llm.with_structured_output(Sentiment).invoke(
        f"Is this news about {state['stock']} positive or negative for investors?\n{state['headlines']}")
    return {"sentiment": answer.sentiment}


# 4. The two endings
def why_buy(state):
    reply = llm.invoke(f"In 2-3 sentences, why might an investor consider {state['stock']}?\n{state['headlines']}")
    return {"result": reply.content}

def alternatives(state):
    reply = llm.invoke(f"The news about {state['stock']} is negative. In 2-3 sentences, what kind of "
                       f"alternatives might an investor look at?\n{state['headlines']}")
    return {"result": reply.content}


# 5. Build the graph - after classify, the sentiment picks the next node
graph = StateGraph(NewsState)
graph.add_node("fetch_news", fetch_news)
graph.add_node("classify", classify)
graph.add_node("why_buy", why_buy)
graph.add_node("alternatives", alternatives)
graph.add_edge(START, "fetch_news")
graph.add_edge("fetch_news", "classify")
graph.add_conditional_edges("classify", lambda state: state["sentiment"],
                            {"positive": "why_buy", "negative": "alternatives"})
graph.add_edge("why_buy", END)
graph.add_edge("alternatives", END)
app = graph.compile()

# 6. Run it (only when run directly - LangGraph Studio imports `app` without running this)
if __name__ == "__main__":
    stock = input("Company (e.g. HDFC Bank): ") or "HDFC Bank"
    result = app.invoke({"stock": stock, "headlines": "", "sentiment": "", "result": ""})
    print("\nSentiment:", result["sentiment"])
    print(result["result"])
