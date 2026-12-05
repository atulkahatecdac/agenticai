# Turning traced conversations into fine-tuning data.
# Real questions with good answers are the best training examples - after cleaning:
#   keep the ones users liked -> hide personal data -> drop repeats -> split 80/20 -> write JSONL
# Input: 16 sample traces in data/sample_support_traces.jsonl (no API key needed)

import json
import os
import random
import re

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SYSTEM = "You are the support assistant for an online store. Answer briefly and politely."

# Step 1: Load the traces
with open(os.path.join(BASE_DIR, "data", "sample_support_traces.jsonl"), encoding="utf-8") as f:
    traces = [json.loads(line) for line in f if line.strip()]
print("Traces loaded:", len(traces))


# Step 2: A small function that hides emails, phone numbers and card numbers
def hide_personal_data(text):
    text = re.sub(r"[\w.+-]+@[\w-]+\.[\w.]+", "<EMAIL>", text)
    text = re.sub(r"(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}", "<PHONE>", text)
    text = re.sub(r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b", "<CARD>", text)
    return text


# Step 3: Keep only good, clean, new examples
examples = []
seen = set()
for t in traces:
    if t["error"] or t["feedback"].get("thumbs") != 1:     # failed, or not liked
        continue
    question = hide_personal_data(t["inputs"]["question"])
    answer = hide_personal_data(t["outputs"]["answer"])
    if (question, answer) in seen:                         # a repeat
        continue
    seen.add((question, answer))
    examples.append({"messages": [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": question},
        {"role": "assistant", "content": answer},
    ]})
print("Examples kept:", len(examples))

# Step 4: Split 80/20: the test set is never trained on
random.Random(42).shuffle(examples)
cut = int(len(examples) * 0.8)
splits = {"train": examples[:cut], "test": examples[cut:]}

# Step 5: Write one JSON example per line (the format OpenAI and Hugging Face expect)
for name, rows in splits.items():
    with open(os.path.join(BASE_DIR, "data", f"finetune_{name}.jsonl"), "w", encoding="utf-8") as f:
        for row in rows:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")
    print(f"Wrote {len(rows)} examples to data/finetune_{name}.jsonl")

print("\nOne training example:")
print(json.dumps(splits["train"][0], indent=2, ensure_ascii=False))
