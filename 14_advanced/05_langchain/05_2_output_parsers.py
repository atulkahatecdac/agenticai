# The model always replies with text. A parser turns that text into
# what your code needs: a string, a dictionary, or a checked object.

from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser, JsonOutputParser, PydanticOutputParser
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# 1. A string
print("--- 1. A string ---")
prompt = ChatPromptTemplate.from_template("Answer briefly: What is the capital of Japan?")
chain = prompt | llm | StrOutputParser()
print(chain.invoke({}))

# 2. A dictionary (the model picks the keys)
print("\n--- 2. A dictionary ---")
parser = JsonOutputParser()
prompt = ChatPromptTemplate.from_template(
    "Give the name, country and population of {city}.\n{format_instructions}"
)
chain = prompt | llm | parser
result = chain.invoke({"city": "Tokyo", "format_instructions": parser.get_format_instructions()})
print(result)


# 3. A checked object (you pick the fields)
print("\n--- 3. A checked object ---")
class CityInfo(BaseModel):
    name: str
    country: str
    population: int
    famous_for: list[str]

parser = PydanticOutputParser(pydantic_object=CityInfo)
prompt = ChatPromptTemplate.from_template(
    "Tell me about {city}.\n{format_instructions}"
)
chain = prompt | llm | parser
city = chain.invoke({"city": "Paris", "format_instructions": parser.get_format_instructions()})
print(city)
print("Population:", city.population)
