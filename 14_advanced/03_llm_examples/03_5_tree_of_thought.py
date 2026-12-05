# Tree-of-thought: instead of one line of reasoning, explore several,
# score each one, and keep the best.
#   1. branch - the model suggests 3 different ways to handle Asha's case
#   2. score  - each option on its own: does the policy allow it? if yes, how good is it (1-10)?
#   3. choose - the best-scoring option wins
# Compare with a direct answer: one path, no options weighed.

import re
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv(override=True)

client = OpenAI()

def ask(prompt):
    response = client.chat.completions.create(model="gpt-4o-mini", temperature=0,
                                              messages=[{"role": "user", "content": prompt}])
    return response.choices[0].message.content.strip()


case = ("Asha Rao's wireless mouse (order 102, Rs 799) was delivered on 20 Nov 2026. "
        "It stopped clicking. Today is 5 Dec 2026. She asks for her money back.")
policy = ("Mice can be returned within 7 days of delivery for a refund. "
          "Mice have a 6-month warranty: faults are repaired or replaced free by KeyFix.")

# Step 1: a direct answer, for comparison
print("--- Direct answer ---")
print(ask(f"{case}\nPolicy: {policy}\nWhat should the support desk do? One sentence."))

# Step 2: branch - three different options, one per line
print("\n--- Tree-of-thought ---")
options = ask(f"{case}\nSuggest 3 different ways the support desk could handle this. "
              "One short line each, no numbering.").splitlines()
options = [option.strip("-• ") for option in options if option.strip()][:3]

# Step 3: check each option on its own - is it allowed? then, how good is it for Asha?
scores = []
for option in options:
    check = ask(f"{case}\nPolicy: {policy}\nOption: {option}\n"
                "Does the policy allow this option? Write one sentence of reasoning, "
                "then on a new line only: yes or no")
    allowed = check.splitlines()[-1].strip().lower().startswith("yes")
    score = 0
    if allowed:
        reply = ask(f"{case}\nOption: {option}\nFrom 1 to 10, how fast and kind is this for the customer? "
                    "Reply with the number only.")
        score = int(re.search(r"\d+", reply).group())      # the first number in the reply
    scores.append(score)
    print(f"  allowed: {'yes' if allowed else 'no '}  score: {score:>2}  {option}")

# Step 4: choose the best branch
print("\nChosen:", options[scores.index(max(scores))])
