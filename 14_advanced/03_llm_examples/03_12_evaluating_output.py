# Evaluating and benchmarking LLM output: a small test set, two models, three measures.
#   accuracy - does the answer contain the fact it must contain?
#   speed    - seconds per answer
#   cost     - tokens used
# Same questions, same policy, same checks - so the two models can be compared fairly.

import time
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv(override=True)

client = OpenAI()

policy = ("Laptops: return within 7 days, warranty 2 years. Mobiles: return within 7 days, warranty 1 year. "
          "Keyboards: return within 10 days, warranty 1 year. Mice: return within 7 days, warranty 6 months. "
          "Delivery is free above Rs 999. Refunds take 5 to 7 working days after inspection.")

# Step 1: the test set - a question and a fact the answer must contain
tests = [
    ("How long is the warranty on a mouse?", "6 months"),
    ("How many days do I have to return a keyboard?", "10"),
    ("Is delivery free on a Rs 799 mouse?", "no"),
    ("How long does a refund take after inspection?", "5 to 7"),
    ("What is the warranty on a laptop?", "2 years"),
]

# Step 2: run every test on each model, and measure
for model in ["gpt-4o-mini", "gpt-4.1-mini"]:
    right, seconds, tokens = 0, 0.0, 0
    print(f"\n--- {model} ---")
    for question, must_contain in tests:
        start = time.time()
        response = client.chat.completions.create(
            model=model, temperature=0,
            messages=[{"role": "system", "content": "Answer in one short sentence, using only this policy: " + policy},
                      {"role": "user", "content": question}])
        seconds += time.time() - start
        tokens += response.usage.total_tokens
        answer = response.choices[0].message.content
        passed = must_contain.lower() in answer.lower()
        right += passed
        print(f"  {'OK' if passed else 'X '}  {question:<48} {answer[:60]}")
    print(f"  Accuracy {right}/{len(tests)}   {seconds / len(tests):.2f} s per answer   {tokens} tokens")
