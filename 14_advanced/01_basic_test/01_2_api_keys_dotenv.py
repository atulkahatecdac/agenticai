# Keeping API keys out of your code with python-dotenv.
# The key lives in a file called .env (in the repo root), which is never committed to Git.
# load_dotenv() copies its lines into the environment; the code only reads the environment.

import os
from dotenv import load_dotenv
from openai import OpenAI

# Step 1: load .env (it searches this folder, then the folders above it)
# override=True: the .env value wins over an old value already set in the terminal
found = load_dotenv(override=True)
print("Found a .env file:", found)

# Step 2: read the key from the environment - never print the key itself
key = os.getenv("OPENAI_API_KEY")
print("OPENAI_API_KEY is set:", key is not None)

# Step 3: the OpenAI client finds the key in the environment by itself
client = OpenAI()
reply = client.responses.create(model="gpt-4o-mini", input="Say 'the key works' in three words.")
print("OpenAI says:", reply.output_text)
