# The model always replies with text. A parser turns that text into
# what your code needs: a string, a dictionary, or a checked object.
# All three read the same customer email.

from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser, JsonOutputParser, PydanticOutputParser
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

email = ("Hi, I'm Asha Rao. The wireless mouse from order 102 (Rs 799) stopped clicking "
         "after a week. I'd like my money back please.")

# Step 1: a string
print("--- 1. A string ---")
prompt = ChatPromptTemplate.from_template("Summarise this email in one line:\n{email}")
chain = prompt | llm | StrOutputParser()
print(chain.invoke({"email": email}))

# Step 2: a dictionary (the model picks the keys)
print("\n--- 2. A dictionary ---")
parser = JsonOutputParser()
prompt = ChatPromptTemplate.from_template(
    "Pull out the customer name, product and order number.\n{email}\n{format_instructions}")
chain = prompt | llm | parser
print(chain.invoke({"email": email, "format_instructions": parser.get_format_instructions()}))


# Step 3: a checked object (you pick the fields and their types)
print("\n--- 3. A checked object ---")
class Complaint(BaseModel):
    customer: str
    order_id: int
    amount: int
    wants: str          # "refund", "replacement" or "repair"

parser = PydanticOutputParser(pydantic_object=Complaint)
prompt = ChatPromptTemplate.from_template("Read this email.\n{email}\n{format_instructions}")
chain = prompt | llm | parser
complaint = chain.invoke({"email": email, "format_instructions": parser.get_format_instructions()})
print(complaint)
print("Order number + 1 =", complaint.order_id + 1, " <- a real int, not text")
