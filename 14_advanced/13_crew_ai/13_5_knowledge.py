# 13_5 - Giving an agent knowledge: a document it can look things up in.
# The shop's policy file becomes the agent's knowledge. CrewAI cuts it into
# chunks, stores them, and finds the right ones for each question.

from pathlib import Path
from dotenv import load_dotenv
from crewai import Agent, Task, Crew
from crewai.knowledge.source.string_knowledge_source import StringKnowledgeSource

load_dotenv(override=True)

# Step 1 - The policy file from module 10, as a knowledge source
faq = (Path(__file__).parent.parent / "10_mcp" / "data" / "product_faq.txt").read_text(encoding="utf-8")
policy = StringKnowledgeSource(content=faq)

# Step 2 - An agent with that knowledge
helper = Agent(
    role="Policy Helper",
    goal="Answer questions about the shop's warranty and return rules",
    backstory="You answer only from the shop's policy.",
    knowledge_sources=[policy],
    llm="gpt-4o-mini",
)

# Step 3 - Two questions the policy can answer, as two tasks in one crew
task1 = Task(description="How long is the warranty on a mouse?",
             expected_output="A short answer of 1-2 sentences", agent=helper)
task2 = Task(description="I returned my keyboard yesterday. When do I get my money back?",
             expected_output="A short answer of 1-2 sentences", agent=helper)
Crew(agents=[helper], tasks=[task1, task2]).kickoff()

for task in [task1, task2]:
    print("Q:", task.description)
    print("A:", task.output.raw, "\n")
