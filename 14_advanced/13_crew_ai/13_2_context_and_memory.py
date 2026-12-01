# Two ideas on one two-agent crew:
#   Context - hands one task's result to the next task, in the same run
#   Memory  - keeps what the crew learned for the next run
# Run 1 is about Apple. Run 2 is about Microsoft, and is asked to compare with Apple -
# but run 2 never looks Apple up, so Apple's numbers can only come from memory.

from dotenv import load_dotenv
from crewai import Agent, Task, Crew
from crewai.tools import tool
from crewai.memory import EntityMemory

load_dotenv(override=True)

# Sample figures (fixed, so every run is the same)
STOCKS = {
    "AAPL": "Apple: price $228, P/E 31, revenue growth 6%, profit margin 24%",
    "MSFT": "Microsoft: price $420, P/E 35, revenue growth 16%, profit margin 36%",
}


# 1. A tool the analyst can call
@tool("StockSnapshot")
def stock_snapshot(ticker: str) -> str:
    """Get the key figures for a stock ticker, e.g. AAPL."""
    return STOCKS.get(ticker.upper(), f"No data for {ticker}")


# 2. Two agents
analyst = Agent(role="Financial Data Analyst", goal="Fetch a company's key figures",
                backstory="You report numbers plainly.", tools=[stock_snapshot], llm="gpt-4o-mini")
writer = Agent(role="Investment Writer", goal="Write a short brief for a retail investor",
               backstory="You explain numbers in plain English.", llm="gpt-4o-mini")

# 3. Two tasks - context=[fetch_task] hands the analyst's figures to the writer
fetch_task = Task(description="Get the figures for {ticker}.", expected_output="The figures",
                  agent=analyst)
brief_task = Task(description="Write a 3-sentence brief on {ticker}. {followup}",
                  expected_output="3 plain sentences", agent=writer, context=[fetch_task])


# 4. Memory - CrewAI ignores memories that score below 0.6; ours score lower, so lower the bar
class EasierRecallMemory(EntityMemory):
    def search(self, query, limit=5, score_threshold=0.3):
        return super().search(query, limit=limit, score_threshold=score_threshold)

crew = Crew(agents=[analyst, writer], tasks=[fetch_task, brief_task],
            memory=True, entity_memory=EasierRecallMemory())
crew.reset_memories("all")      # start clean, so the demo is the same every time

# 5. Run 1: Apple
print("--- Run 1: Apple ---")
print(crew.kickoff(inputs={"ticker": "AAPL", "followup": ""}))

# 6. Run 2: Microsoft, compared with Apple from memory
print("\n--- Run 2: Microsoft ---")
print(crew.kickoff(inputs={"ticker": "MSFT",
                           "followup": "Add one sentence comparing it with Apple's profit margin - give the "
                                       "exact number you remember. Do not look Apple up."}))
