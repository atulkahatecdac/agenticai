# The same SQL agent as 06_3 - but LangGraph's ready-made agent runs the loop for us.
# Compare: 06_3 wrote the loop by hand (about 15 lines); here it is one function call.

import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_community.agent_toolkits import SQLDatabaseToolkit
from langchain_community.utilities import SQLDatabase
from langgraph.prebuilt import create_react_agent

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# 1. The same database and tools as 06_3
db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "03_llm_examples", "sales.db")
db = SQLDatabase.from_uri(f"sqlite:///{os.path.abspath(db_path)}")
tools = SQLDatabaseToolkit(db=db, llm=llm).get_tools()

# 2. A ready-made agent: it asks the model, runs the tools, and repeats
agent = create_react_agent(llm, tools, prompt="Look at a table's columns before writing a query. "
                                              "Check each query before running it.")

# 3. Ask a question (recursion_limit is the step limit)
question = "Which product generated the highest total revenue, and what was that total?"
result = agent.invoke({"messages": [("user", question)]}, {"recursion_limit": 17})

# 4. Show the tools it used, then the answer
for message in result["messages"]:
    for call in getattr(message, "tool_calls", []):
        print(f"  {call['name']}({call['args']})")
print("ANSWER:", result["messages"][-1].content)
