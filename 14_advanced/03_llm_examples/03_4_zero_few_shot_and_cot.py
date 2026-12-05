# Zero-shot, one-shot, few-shot and chain-of-thought prompting, compared on one task:
# sort customer messages into refund, warranty, delivery or other.
# Our shop has a house rule the model can't guess: broken within 7 days of delivery
# is a refund; broken later is a warranty repair - even if the customer asks for money back.
#   zero-shot  - just ask
#   one-shot   - show one solved example
#   few-shot   - show five solved examples
#   few-shot + chain-of-thought - the same five examples, each with one line of reasoning

from openai import OpenAI
from dotenv import load_dotenv

load_dotenv(override=True)

client = OpenAI()

# Step 1: test messages, with the label our shop expects
tests = [
    ("My mouse stopped working 3 days after it arrived.", "refund"),
    ("The keyboard broke after 2 months. I want my money back.", "warranty"),
    ("Order 103 still hasn't arrived.", "delivery"),
    ("Two months in, my laptop's fan is noisy. Refund please.", "warranty"),
    ("Do you have a store in Pune?", "other"),
]

# Step 2: solved examples - a message, the reasoning, and the label
examples = [
    ("The mouse stopped clicking after 4 months, refund please.",
     "It broke 4 months after delivery, more than 7 days.", "warranty"),
    ("My phone died 2 days after delivery.",
     "It broke 2 days after delivery, within 7 days.", "refund"),
    ("Where is my parcel?",
     "It has not arrived yet.", "delivery"),
    ("A key on my new keyboard stopped working on day 5.",
     "It broke 5 days after delivery, within 7 days.", "refund"),
    ("Three months later the phone won't charge. I want my money back.",
     "It broke 3 months after delivery, more than 7 days.", "warranty"),
]

instruction = "Label the customer message as refund, warranty, delivery or other."

def make_prompt(message, shots, with_reasoning):
    solved = ""
    for text, reasoning, label in examples[:shots]:
        solved += f"Message: {text}\n"
        if with_reasoning:
            solved += f"Reasoning: {reasoning}\n"
        solved += f"Label: {label}\n\n"
    ending = "Write one line of reasoning, then the label." if with_reasoning else "Reply with the label only."
    return f"{instruction} {ending}\n\n{solved}Message: {message}\n"


# Step 3: run every test with each prompt and count the right answers
for name, shots, with_reasoning in [("zero-shot", 0, False), ("one-shot", 1, False),
                                    ("few-shot", 5, False), ("few-shot + chain-of-thought", 5, True)]:
    right = 0
    print(f"\n--- {name} ---")
    for message, expected in tests:
        response = client.chat.completions.create(
            model="gpt-4o-mini", temperature=0,
            messages=[{"role": "user", "content": make_prompt(message, shots, with_reasoning)}])
        reply = response.choices[0].message.content.strip()
        label = reply.split("Label:")[-1].strip().lower()        # the label is the last thing written
        right += label == expected
        print(f"  {'OK' if label == expected else 'X '}  {label:<9} {message[:50]}")
        if with_reasoning:
            print("             ", reply.splitlines()[0])
    print(f"  Score: {right}/{len(tests)}")
