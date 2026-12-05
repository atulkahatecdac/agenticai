# Routing what the customer wants with function calling (raw OpenAI API).
# We describe three functions. For each message the model picks one - and fills in
# its arguments - or answers without any. Our code then runs the chosen function.

import json
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv(override=True)

client = OpenAI()

# Step 1: the three functions our support desk can run (stand-ins for real systems)
def track_order(order_id):
    return f"Order {order_id} is with ShipFast, arriving in 2 days."

def start_return(order_id, reason):
    return f"Return opened for order {order_id} ({reason}). ShipFast will pick it up."

def warranty_claim(order_id, fault):
    return f"Warranty claim opened for order {order_id}: {fault}. KeyFix will contact you."

functions = {"track_order": track_order, "start_return": start_return, "warranty_claim": warranty_claim}

# Step 2: describe them to the model - name, what it is for, and its arguments (a JSON schema)
def function_schema(name, description, properties):
    return {"type": "function", "function": {
        "name": name, "description": description,
        "parameters": {"type": "object", "properties": properties, "required": list(properties)}}}

tools = [
    function_schema("track_order", "Where an order is now. Use when the customer asks about delivery.",
                    {"order_id": {"type": "integer"}}),
    function_schema("start_return", "Return a product for a refund, within 7 days of delivery.",
                    {"order_id": {"type": "integer"}, "reason": {"type": "string"}}),
    function_schema("warranty_claim", "Repair or replace a faulty product under warranty.",
                    {"order_id": {"type": "integer"}, "fault": {"type": "string"}}),
]
print(tools[0])     # what the model actually receives for one function

# Step 3: four messages - the model routes each one
messages = [
    "Where is my order 103?",
    "I want to send back order 104, I changed my mind. It came yesterday.",
    "The mouse from order 102 stopped clicking after two weeks. Please fix it.",
    "Thank you, you were very helpful!",
]
for text in messages:
    print(f"\nCustomer: {text}")
    response = client.chat.completions.create(
        model="gpt-4o-mini", temperature=0, tools=tools,
        messages=[{"role": "user", "content": text}])
    message = response.choices[0].message
    if not message.tool_calls:
        print("  no function ->", message.content)
        continue
    for call in message.tool_calls:
        arguments = json.loads(call.function.arguments)
        print(f"  routed to {call.function.name}({arguments})")
        print("  ->", functions[call.function.name](**arguments))
