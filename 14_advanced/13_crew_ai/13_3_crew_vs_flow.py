# Crew vs Flow.
#   A Crew is the team that does the work.
#   A Flow runs the whole app: it decides what happens next, and when to call a crew.
# This flow looks up a stock, checks whether the data is good enough, and only then
# asks a crew to write an analysis. Bad data goes down a different path.

from dotenv import load_dotenv
from pydantic import BaseModel
from crewai import Agent, Task, Crew
from crewai.flow.flow import Flow, start, listen, router, or_

load_dotenv(override=True)

# Sample figures (fixed)
STOCKS = {"AAPL": "Apple: price $228, P/E 34, revenue growth 6%, profit margin 24%"}


# 1. The flow's shared state - every step can read and change it
class ResearchState(BaseModel):
    ticker: str = ""
    figures: str = ""
    report: str = ""


class StockResearchFlow(Flow[ResearchState]):

    # 2. Start: look up the figures
    @start()
    def fetch_figures(self):
        self.state.figures = STOCKS.get(self.state.ticker, "")
        print("[fetch_figures]", self.state.figures or "nothing found")

    # 3. Router: pick a path by returning a word
    @router(fetch_figures)
    def check_data(self):
        return "good" if self.state.figures else "missing"

    # 4a. Good data: hand it to a crew
    @listen("good")
    def analyse_with_crew(self):
        analyst = Agent(role="Equity Analyst", goal="Write a short, balanced investment take",
                        backstory="You use only the figures you are given.", llm="gpt-4o-mini")
        task = Task(description=f"Write a 2-sentence investment take on: {self.state.figures}",
                    expected_output="2 balanced sentences", agent=analyst)
        self.state.report = str(Crew(agents=[analyst], tasks=[task]).kickoff())

    # 4b. Missing data: explain instead
    @listen("missing")
    def explain_missing(self):
        self.state.report = f"No data for '{self.state.ticker}', so no analysis."

    # 5. Both paths end here (or_ = "after either of these")
    @listen(or_(analyse_with_crew, explain_missing))
    def finish(self):
        print("[finish]", self.state.report)


# 6. Run it twice: once with good data, once with a made-up ticker
print("--- Run 1: AAPL ---")
StockResearchFlow().kickoff(inputs={"ticker": "AAPL"})

print("\n--- Run 2: XYZ ---")
StockResearchFlow().kickoff(inputs={"ticker": "XYZ"})
