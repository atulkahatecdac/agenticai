# Pulling structured data out of a customer email, two ways:
#   1. JSON mode     - the reply is always valid JSON, but the model picks the keys and types
#   2. Pydantic      - the reply must match OUR fields and types (a response schema)

import json
from typing import Literal
from openai import OpenAI
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv(override=True)

client = OpenAI()

email = """Hello, this is Asha Rao. I ordered a wireless mouse (order no. 102) for Rs 799.
It was delivered on 20 November and stopped clicking last week.
I'd like a replacement please. My phone is 98220 12345."""

# Step 1: JSON mode - valid JSON is guaranteed, the shape is not
response = client.chat.completions.create(
    model="gpt-4o-mini", temperature=0,
    response_format={"type": "json_object"},
    messages=[{"role": "user", "content": f"Extract the important details from this email as JSON:\n{email}"}],
)
data = json.loads(response.choices[0].message.content)
print("--- 1. JSON mode ---")
print(json.dumps(data, indent=2))


# Step 2: a Pydantic model - our field names, our types, a fixed list of choices
class Complaint(BaseModel):
    customer_name: str
    order_id: int
    product: str
    amount: float
    delivered_on: str
    wants: Literal["refund", "replacement", "repair"]

response = client.responses.parse(
    model="gpt-4o-mini", temperature=0,
    input=[{"role": "user", "content": f"Extract the complaint from this email:\n{email}"}],
    text_format=Complaint,
)
complaint = response.output_parsed       # a checked Complaint object, not text
print("\n--- 2. Pydantic ---")
print(complaint)
print("order_id + 1 =", complaint.order_id + 1, "   wants:", complaint.wants)
