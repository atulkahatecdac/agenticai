# Handing work between agents in a fixed shape.
# The researcher must return a ResearchFinding (checked fields), not free text.
# Our code then reads the fields, and the writer gets exactly what it needs.

from dotenv import load_dotenv
from pydantic import BaseModel
from crewai import Agent, Task, Crew

load_dotenv(override=True)

# Sample data (fixed)
FIGURES = "NVIDIA: revenue growth 94%, profit margin 55%, debt/equity 0.2"
NEWS = "Data-centre demand stays strong; new export limits on some chips"


# 1. The shape we want back
class ResearchFinding(BaseModel):
    company: str
    revenue_growth: float   # 0.94 means 94%
    risk_level: str         # low, medium or high
    evidence: list[str]


# 2. The researcher must fill that shape (output_pydantic)
researcher = Agent(role="Equity Researcher", goal="Produce a checked research finding",
                   backstory="You only use the data you are given.", llm="gpt-4o-mini")
research_task = Task(
    description=f"Figures: {FIGURES}\nNews: {NEWS}\n"
                "Report revenue_growth as a decimal, risk_level as low, medium or high, "
                "and list the facts you used as evidence.",
    expected_output="A ResearchFinding",
    agent=researcher,
    output_pydantic=ResearchFinding,
)
Crew(agents=[researcher], tasks=[research_task]).kickoff()

# 3. Our code reads real fields - no text parsing
finding = research_task.output.pydantic
print(finding.model_dump_json(indent=2))
print("Growth as a percent:", f"{finding.revenue_growth:.0%}")

# 4. The writer gets the fields it needs
writer = Agent(role="Investor Note Writer", goal="Write a short investor note",
               backstory="You trust the fields you are given.", llm="gpt-4o-mini")
note_task = Task(
    description=f"Write a 3-sentence note on {finding.company}: growth {finding.revenue_growth:.0%}, "
                f"risk {finding.risk_level}, evidence: {'; '.join(finding.evidence)}.",
    expected_output="3 plain sentences",
    agent=writer,
)
print("\n" + str(Crew(agents=[writer], tasks=[note_task]).kickoff()))
