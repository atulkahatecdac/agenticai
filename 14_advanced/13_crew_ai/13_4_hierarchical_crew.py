# A crew with a manager.
# Normally the tasks run in a fixed order. Here a manager agent decides which
# specialist to ask, reads their answers, and writes the final recommendation.

from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process
from crewai.tools import tool

load_dotenv(override=True)

# Sample data (fixed)
FIGURES = "Microsoft: price $420, P/E 35, revenue growth 16%, profit margin 36%, debt/equity 0.3"
NEWS = "- Cloud revenue beats forecasts\n- New AI features announced for Office\n- EU opens a review of a cloud deal"


# 1. Two tools
@tool("Figures")
def get_figures(ticker: str) -> str:
    """Get the key financial figures for a stock."""
    return FIGURES

@tool("News")
def get_news(ticker: str) -> str:
    """Get recent news headlines for a stock."""
    return NEWS


# 2. Three specialists
fundamentals = Agent(role="Fundamentals Analyst", goal="Judge the company's financial health",
                     backstory="You read growth, margins and debt.", tools=[get_figures], llm="gpt-4o-mini")
news = Agent(role="News Analyst", goal="Judge what recent news means for the stock",
             backstory="You read headlines and judge the mood.", tools=[get_news], llm="gpt-4o-mini")
valuation = Agent(role="Valuation Analyst", goal="Judge whether the stock looks cheap or expensive",
                  backstory="You compare the P/E with growth.", tools=[get_figures], llm="gpt-4o-mini")

# 3. The manager - it delegates and reviews, but does no research itself
manager = Agent(role="Research Manager",
                goal="Get one final buy/hold/sell recommendation from the specialists",
                backstory="You ask the right specialist, review what they say, and decide. "
                          "Use at most 5 steps.",
                llm="gpt-4o-mini")

# 4. One task with no agent - the manager decides who works on it
task = Task(description="Give a buy/hold/sell recommendation for MSFT. Ask the specialists you need.",
            expected_output="Buy, hold or sell, with one reason each from fundamentals, news and valuation")

# 5. A hierarchical crew
crew = Crew(agents=[fundamentals, news, valuation], tasks=[task],
            process=Process.hierarchical, manager_agent=manager, verbose=True)

print(crew.kickoff())
