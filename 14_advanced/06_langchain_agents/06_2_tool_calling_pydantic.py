# Two uses of Pydantic with tools:
#   1. check the tool's inputs  - "sentences" must be between 1 and 10
#   2. shape the final answer   - name, designer and year as separate fields

import requests
import warnings
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage, ToolMessage

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning


# 1. The tool's inputs, with rules the model must follow
class SearchInput(BaseModel):
    topic: str = Field(description="An article name, e.g. 'Eiffel Tower' - not a question")
    sentences: int = Field(default=4, ge=1, le=10, description="How many sentences to return (1-10)")


@tool("search_wikipedia", args_schema=SearchInput)
def search_wikipedia(topic: str, sentences: int = 4) -> str:
    """Look up a topic on Wikipedia and return the start of the article."""
    params = {"action": "query", "format": "json", "formatversion": 2, "generator": "search",
              "gsrsearch": topic, "gsrlimit": 1, "prop": "extracts", "exintro": 1,
              "explaintext": 1, "exsentences": sentences}
    headers = {"User-Agent": "agenticai-course-demo/1.0"}
    pages = requests.get("https://en.wikipedia.org/w/api.php", params=params,
                         headers=headers, timeout=10).json()["query"]["pages"]
    return pages[0]["extract"]


# 2. The shape of the final answer
class LandmarkAnswer(BaseModel):
    name: str
    city: str
    designer: str
    year_completed: int


llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# 3. Let the model call the tool
messages = [HumanMessage("Using Wikipedia, who designed and built the Eiffel Tower, and when?")]
ai_message = llm.bind_tools([search_wikipedia]).invoke(messages)
messages.append(ai_message)
for call in ai_message.tool_calls:
    print(f"model asked for: {call['name']}({call['args']})")
    messages.append(ToolMessage(content=search_wikipedia.invoke(call["args"]), tool_call_id=call["id"]))

# 4. Ask for the answer in our shape
answer = llm.with_structured_output(LandmarkAnswer).invoke(messages)
print(answer)
print("Completed in:", answer.year_completed)
