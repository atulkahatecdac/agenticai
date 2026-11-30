# Creating an evaluation dataset in LangSmith.
#
# A dataset is a fixed list of test questions, each with the answer we expect.
# We run every new version of the bot against it, so results can be compared.
#   golden examples: clear questions with one correct answer
#   edge cases:      questions designed to trip the bot up
#
# This script only CREATES the dataset. 09_4 - 09_6 use it.
# Run it, then open LangSmith -> Datasets & Experiments -> agenticai-09-support-bot

from dotenv import load_dotenv
from langsmith import Client

from support_bot import DATASET_NAME

load_dotenv(override=True)

EXAMPLES = [
    # --- golden examples ---
    {
        "inputs": {"question": "My order hasn't shipped after 9 business days. What can I do?"},
        "outputs": {"answer": "You can get a free express reshipment or a full refund."},
        "metadata": {"type": "golden"},
    },
    {
        "inputs": {"question": "I bought a jacket 3 weeks ago, never wore it and the tags are on. Can I return it?"},
        "outputs": {"answer": "Yes - it is within 30 days and unused, so you get a full refund."},
        "metadata": {"type": "golden"},
    },
    {
        "inputs": {"question": "We want to order 60 units. Is there a discount?"},
        "outputs": {"answer": "Yes - orders of 50 or more units get 10% off; contact sales for a quote."},
        "metadata": {"type": "golden"},
    },
    # --- edge cases ---
    {
        # A trap: within 30 days, but the item has been USED
        "inputs": {"question": "I bought a blender 10 days ago and used it a few times. Can I return it?"},
        "outputs": {"answer": "No - only unused items can be returned."},
        "metadata": {"type": "edge_case"},
    },
    {
        # Missing information: the bot should ask, not guess
        "inputs": {"question": "I want my money back."},
        "outputs": {"answer": "Ask which order it is and what the problem is before deciding."},
        "metadata": {"type": "edge_case"},
    },
]

client = Client()

# Start fresh each time, so edits to EXAMPLES take effect
if client.has_dataset(dataset_name=DATASET_NAME):
    client.delete_dataset(dataset_name=DATASET_NAME)

dataset = client.create_dataset(DATASET_NAME, description="Support bot test questions")
client.create_examples(dataset_id=dataset.id, examples=EXAMPLES)

print(f"Created dataset '{DATASET_NAME}' with {len(EXAMPLES)} examples.")
print("Open LangSmith -> Datasets & Experiments to see it.")
