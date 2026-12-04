# 13_1 - Your first crew: one agent, one task.
#   Agent - who does the work (a role, a goal, a backstory)
#   Task  - what to produce, and who does it
#   Crew  - runs the tasks

from dotenv import load_dotenv
from crewai import Agent, Task, Crew

load_dotenv(override=True)

# Step 1 - The agent
writer = Agent(
    role="Support Writer",
    goal="Write short, friendly replies to shop customers",
    backstory="You work for a small electronics shop. You use only the facts you are given.",
    llm="gpt-4o-mini",
)

# Step 2 - The task ({message} and {facts} are filled in when the crew starts)
reply_task = Task(
    description="Customer message: {message}\nFacts: {facts}\nWrite a reply to the customer.",
    expected_output="A reply of at most 4 sentences, signed 'The Shop Team'",
    agent=writer,
)

# Step 3 - The crew
crew = Crew(agents=[writer], tasks=[reply_task])

# Step 4 - Run it
result = crew.kickoff(inputs={
    "message": "Hi, I am Asha Rao. My mouse has stopped working. What can I do?",
    "facts": "Mouse delivered 20 November 2026. Today is 4 December 2026. "
             "Mouse warranty: 6 months. Warranty claims: reply with a photo of the mouse.",
})
print(result)
