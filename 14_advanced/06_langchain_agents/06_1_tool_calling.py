# Giving the model a tool.
# We write a normal Python function, mark it with @tool, and hand it to the model.
# The model decides by itself whether it needs the tool:
#   "Who built the Eiffel Tower?"  -> it calls search_wikipedia
#   "What is 2 * 2?"               -> it just answers

import requests
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage, ToolMessage

load_dotenv(override=True)


# 1. The tool: look a topic up on Wikipedia (free, no key)
@tool
def search_wikipedia(topic: str) -> str:
    """Look up a topic on Wikipedia. Input: an article name such as 'Eiffel Tower',
    not a question. Returns the first few sentences of the article."""
    params = {"action": "query", "format": "json", "formatversion": 2, "generator": "search",
              "gsrsearch": topic, "gsrlimit": 1, "prop": "extracts", "exintro": 1,
              "explaintext": 1, "exsentences": 4}
    headers = {"User-Agent": "agenticai-course-demo/1.0"}   # Wikipedia asks for a name
    pages = requests.get("https://en.wikipedia.org/w/api.php", params=params,
                         headers=headers, timeout=10).json()["query"]["pages"]
    return pages[0]["extract"]


# 2. Give the tool to the model
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
llm_with_tools = llm.bind_tools([search_wikipedia])

# 3. Ask two questions - one needs the tool, one doesn't
for question in ["Tell me who designed and built the Eiffel Tower, and when.",
                 "Tell me what is 2 * 2"]:
    print("\nQUESTION:", question)
    messages = [HumanMessage(question)]
    ai_message = llm_with_tools.invoke(messages)
    messages.append(ai_message)

    # 4. If the model asked for the tool, run it and send back the result
    for call in ai_message.tool_calls:
        print(f"  model asked for: {call['name']}({call['args']})")
        result = search_wikipedia.invoke(call["args"])
        messages.append(ToolMessage(content=result, tool_call_id=call["id"]))

    # 5. The final answer (asked again only if a tool was used)
    final = llm_with_tools.invoke(messages) if ai_message.tool_calls else ai_message
    print("ANSWER:", final.content)
