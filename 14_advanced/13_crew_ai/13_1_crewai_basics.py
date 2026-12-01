# Your first crew: one agent, one task.
#   Agent - who does the work (a role, a goal, a backstory)
#   Task  - what to produce, and who does it
#   Crew  - runs the tasks

from dotenv import load_dotenv
from crewai import Agent, Task, Crew

load_dotenv(override=True)

# 1. The agent
explainer = Agent(
    role="Tech Explainer",
    goal="Explain technical ideas to complete beginners",
    backstory="You are a patient teacher who explains things simply, without jargon.",
    llm="gpt-4o-mini",
)

# 2. The task ({topic} is filled in when the crew starts)
explain_task = Task(
    description="Explain {topic} to a beginner.",
    expected_output="A 3-4 sentence plain-English explanation with one everyday example",
    agent=explainer,
)

# 3. The crew
crew = Crew(agents=[explainer], tasks=[explain_task])

# 4. Run it
result = crew.kickoff(inputs={"topic": "an AI agent"})
print(result)
