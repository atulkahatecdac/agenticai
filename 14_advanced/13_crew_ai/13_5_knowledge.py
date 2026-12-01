# Giving an agent knowledge: documents it can look things up in.
# Two sources: a short glossary and a PDF of investing ratios.
# CrewAI cuts them into chunks, stores them, and finds the right ones for each task.

import os
from dotenv import load_dotenv
from crewai import Agent, Task, Crew
from crewai.knowledge.source.string_knowledge_source import StringKnowledgeSource
from pypdf import PdfReader

load_dotenv(override=True)

# 1. A glossary, as plain text
glossary = StringKnowledgeSource(content="""
P/E ratio: share price divided by earnings per share - how expensive a stock is.
Dividend yield: yearly dividend divided by share price - cash income from a stock.
Beta: how much a stock swings compared with the market; above 1 means more.
""")

# 2. A PDF next to this script - we read its text and hand it over the same way
pdf_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Buffett_Munger_Top_10_Investment_Ratios.pdf")
pdf_text = " ".join(page.extract_text() for page in PdfReader(pdf_path).pages)
ratios_pdf = StringKnowledgeSource(content=pdf_text)

# 3. An agent with both
advisor = Agent(
    role="Portfolio Advisor",
    goal="Explain investing ideas in plain English",
    backstory="You use the glossary and the ratio checklist you were given.",
    knowledge_sources=[glossary, ratios_pdf],
    llm="gpt-4o-mini",
)

# 4. Ask a question the knowledge can answer
task = Task(
    description="What does beta mean, and which ratios on the Buffett & Munger checklist "
                "measure how much debt a company has?",
    expected_output="A short plain-English answer",
    agent=advisor,
)
print(Crew(agents=[advisor], tasks=[task]).kickoff())
