# LangChain's ready-made (built-in) tools - no code of our own.
# Each one is called directly here, the way an agent would call it:
#   Tavily       - web search made for agents (needs TAVILY_API_KEY in .env)
#   DuckDuckGo   - web search, no key
#   Wikipedia    - an encyclopedia summary, no key
#   Python REPL  - runs Python code (careful: it can run ANY code)

from dotenv import load_dotenv
from langchain_tavily import TavilySearch
from langchain_community.tools import DuckDuckGoSearchRun, WikipediaQueryRun
from langchain_community.utilities import WikipediaAPIWrapper
from langchain_experimental.tools import PythonREPLTool

load_dotenv(override=True)

tools = [
    TavilySearch(max_results=1),
    DuckDuckGoSearchRun(),
    WikipediaQueryRun(api_wrapper=WikipediaAPIWrapper(top_k_results=1, doc_content_chars_max=300)),
    PythonREPLTool(),
]

# Step 1: every tool has a name and a description - this is what the model reads
for t in tools:
    print(f"{t.name}: {t.description[:80]}...")

# Step 2: call each one
print("\n--- Tavily ---")
result = tools[0].invoke("wireless mouse buying guide")
print(result["results"][0]["title"], "-", result["results"][0]["url"])

print("\n--- DuckDuckGo ---")
print(tools[1].invoke("wireless mouse buying guide")[:200])

print("\n--- Wikipedia ---")
print(tools[2].invoke("Computer mouse"))

print("\n--- Python REPL ---")
print(tools[3].invoke("print(round(65000 / 799))"))     # how many Rs 799 mice cost as much as a Rs 65,000 laptop
