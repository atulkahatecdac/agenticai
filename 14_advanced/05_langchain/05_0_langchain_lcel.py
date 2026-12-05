# Your first chain: a prompt, a model and a parser joined with the pipe |
# The output of each part becomes the input of the next.

from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

# Step 1: a prompt with one blank: {product}
prompt = ChatPromptTemplate.from_template("Write a one-line tagline for our shop's {product}.")

# Step 2: the model
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# Step 3: a parser that turns the model's reply into plain text
parser = StrOutputParser()

# Step 4: join them with | to make a chain
chain = prompt | llm | parser

# Step 5: run the chain
print(chain.invoke({"product": "wireless mouse"}))
