# ReAct prompting: Reason + Act, with nothing but a prompt.
# The model writes "Thought:" and "Action:" lines. Our code reads the action, runs it,
# and adds an "Observation:" line. Repeat until the model writes "Answer:".
# (Module 06 does the same with real tool calling; this shows the idea underneath.)

from openai import OpenAI
from dotenv import load_dotenv

load_dotenv(override=True)

client = OpenAI()

# Step 1: two "tools" - plain Python functions with the shop's data
def get_order(order_id):
    orders = {"102": "Mouse, Rs 799, delivered 2026-11-20, customer Asha Rao"}
    return orders.get(order_id, "No such order")

def get_policy(product):
    policies = {"mouse": "Return within 7 days of delivery. Warranty 6 months."}
    return policies.get(product.lower(), "No policy found")      # "Mouse" or "mouse" both work

tools = {"get_order": get_order, "get_policy": get_policy}

# Step 2: the ReAct prompt - it teaches the format
prompt = """Answer the question. You can use these actions:
  get_order[order number]   - details of one order
  get_policy[product]       - the return and warranty policy for a product
Use this format, one step at a time, and stop after each Action:
Thought: what you need to find out next
Action: tool_name[input]
When you know the answer, write:
Answer: your answer

Today is 2026-12-05.
Question: Can Asha return order 102 for a refund, or is it a warranty case?
"""

# Step 3: the loop - model writes a step, we run the action, add the observation
for step in range(5):                                       # step limit
    reply = client.chat.completions.create(
        model="gpt-4o-mini", temperature=0, stop=["Observation:"],
        messages=[{"role": "user", "content": prompt}]).choices[0].message.content.strip()
    print(reply)
    prompt += reply + "\n"
    if "Answer:" in reply:
        break
    action = reply.split("Action:")[-1].strip()             # e.g. get_order[102]
    name, argument = action.split("[")
    observation = tools[name.strip()](argument.rstrip("]"))
    print("Observation:", observation)
    prompt += f"Observation: {observation}\n"
