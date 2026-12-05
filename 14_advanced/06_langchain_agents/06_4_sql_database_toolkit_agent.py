# An agent that answers questions from a database.
# LangChain's SQL toolkit gives it four tools: list tables, read a table's columns,
# check a query, run a query. Our own small loop runs the tools the model asks for,
# until the model stops asking and gives the answer.
# Uses shop.db: run ../10_mcp/10_1_create_database.py once first.

import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage, ToolMessage
from langchain_community.agent_toolkits import SQLDatabaseToolkit
from langchain_community.utilities import SQLDatabase

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# Step 1: connect to the shop database and get the four ready-made tools
db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "10_mcp", "shop.db")
db = SQLDatabase.from_uri(f"sqlite:///{os.path.abspath(db_path)}")
tools = SQLDatabaseToolkit(db=db, llm=llm).get_tools()
tools_by_name = {t.name: t for t in tools}
print("Tools:", [t.name for t in tools])

llm_with_tools = llm.bind_tools(tools)


# Step 2: the agent loop - ask the model, run the tools it wants, repeat
def run_agent(question, max_steps=8):
    messages = [SystemMessage("Look at a table's columns before writing a query. "
                              "Check each query before running it."),
                HumanMessage(question)]
    for _ in range(max_steps):                      # always stop eventually
        ai_message = llm_with_tools.invoke(messages)
        messages.append(ai_message)
        if not ai_message.tool_calls:               # no tool wanted = final answer
            return ai_message.content
        for call in ai_message.tool_calls:
            print(f"  {call['name']}({call['args']})")
            result = tools_by_name[call["name"]].invoke(call["args"])
            messages.append(ToolMessage(content=str(result), tool_call_id=call["id"]))
    return "Stopped: no answer after max_steps."


# Step 3: ask a question in plain English
question = "Which customer has spent the most in total, and on which products?"
print("\nQUESTION:", question)
print("ANSWER:", run_agent(question))
