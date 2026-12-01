# Your first chain: a prompt, a model and a parser joined with the pipe |
# The output of each part becomes the input of the next.

from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

# 1. A prompt with one blank: {topic}
prompt = ChatPromptTemplate.from_template("Tell me a short fact about {topic}.")

# 2. The model
llm = ChatOpenAI(model="gpt-4o-mini")

# 3. A parser that turns the model's reply into plain text
parser = StrOutputParser()

# 4. Join them with | to make a chain
chain = prompt | llm | parser

# 5. Run the chain
result = chain.invoke({"topic": "Albert Einstein"})
print(result)
