# The Anthropic (Claude) API - with a system prompt that gives the model a role (a persona).
# Two differences from OpenAI: the system prompt is its own setting (system=),
# and max_tokens is required.

from anthropic import Anthropic
from dotenv import load_dotenv

load_dotenv(override=True)

client = Anthropic()

response = client.messages.create(
    model="claude-haiku-4-5-20251001",
    system=("You are the support expert of an online electronics shop in Pune. "
            "Answer in at most 3 sentences. Never promise a refund; "
            "say the support desk will check the order."),
    max_tokens=200,
    messages=[{"role": "user", "content": "My new mouse stopped clicking after a week. What can I do?"}],
)

print(response.content[0].text)
