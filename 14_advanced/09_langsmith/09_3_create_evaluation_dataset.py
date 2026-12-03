# Step 3 - Create an evaluation dataset in LangSmith.
#
# A dataset is a fixed list of test questions, each with the answer we expect.
# Every version of the assistant runs on the same list, so results compare fairly.
#   golden examples: clear questions with one correct answer
#   edge cases:      questions designed to trip the assistant up
#
# The 6 examples live in data/evaluation_examples.json. This script only
# CREATES the dataset; 09_4 - 09_6 run the assistant on it.

import json
from pathlib import Path

from dotenv import load_dotenv
from langsmith import Client

load_dotenv(override=True)

DATASET_NAME = "insurance-support-evaluation"
DATA_FOLDER = Path(__file__).resolve().parent / "data"

# Read the test questions (customer_id + question, and the expected answer)
examples = json.loads((DATA_FOLDER / "evaluation_examples.json").read_text(encoding="utf-8"))

client = Client()

# Start fresh each time, so edits to the examples take effect
if client.has_dataset(dataset_name=DATASET_NAME):
    client.delete_dataset(dataset_name=DATASET_NAME)

dataset = client.create_dataset(DATASET_NAME, description="Insurance assistant test questions")
client.create_examples(dataset_id=dataset.id, examples=examples)

print(f"Created dataset '{DATASET_NAME}' with {len(examples)} examples.")
print("Open LangSmith -> Datasets & Experiments to see it.")
