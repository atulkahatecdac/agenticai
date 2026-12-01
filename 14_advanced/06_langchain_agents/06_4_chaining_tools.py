# Chaining tools: each tool's answer is the next tool's input.
#   city -> coordinates -> current weather -> what to wear
# No single tool can answer "What should I wear in Tokyo today?" - the agent chains three.
# The weather comes from Open-Meteo (free, no key).

import requests
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage, ToolMessage

load_dotenv(override=True)


# 1. Tool: city -> coordinates
@tool
def find_coordinates(city: str) -> str:
    """Get a city's coordinates as 'latitude,longitude'. Pass the result to get_weather."""
    place = requests.get("https://geocoding-api.open-meteo.com/v1/search",
                         params={"name": city, "count": 1}, timeout=10).json()["results"][0]
    return f"{place['latitude']},{place['longitude']}"


# 2. Tool: coordinates -> weather
@tool
def get_weather(lat_lon: str) -> str:
    """Get the current temperature (C) for 'latitude,longitude' from find_coordinates."""
    lat, lon = lat_lon.split(",")
    now = requests.get("https://api.open-meteo.com/v1/forecast",
                       params={"latitude": lat, "longitude": lon, "current": "temperature_2m"},
                       timeout=10).json()["current"]
    return f"{now['temperature_2m']} C"


# 3. Tool: weather -> clothes (plain Python, no API)
@tool
def what_to_wear(temperature_c: float) -> str:
    """Suggest clothes for a temperature in Celsius."""
    if temperature_c < 10:
        return "a warm coat and gloves"
    if temperature_c < 20:
        return "a light jacket"
    return "a t-shirt"


tools = {t.name: t for t in [find_coordinates, get_weather, what_to_wear]}
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0).bind_tools(list(tools.values()))

# 4. The agent loop: the model picks the next tool from the last result
messages = [HumanMessage("What should I wear outside today in Tokyo?")]
for _ in range(6):                                  # step limit
    ai_message = llm.invoke(messages)
    messages.append(ai_message)
    if not ai_message.tool_calls:
        break
    for call in ai_message.tool_calls:
        result = tools[call["name"]].invoke(call["args"])
        print(f"{call['name']}({call['args']}) -> {result}")
        messages.append(ToolMessage(content=str(result), tool_call_id=call["id"]))

print("\nANSWER:", ai_message.content)
