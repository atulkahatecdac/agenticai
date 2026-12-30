# JSON is a way to write lists and dictionaries as plain text.
# Websites and AI models send and receive their data this way.
import json
import os

FOLDER = os.path.dirname(os.path.abspath(__file__))
ORDER_FILE = os.path.join(FOLDER, "order.json")

# Step 1: a dictionary in Python
order = {"id": 102, "customer": "Asha Rao", "items": ["Mouse", "Mouse pad"], "delivered": True}

# Step 2: dictionary -> JSON text. "dumps" ends in s for "string", which means text.
text = json.dumps(order, indent=2)
print(text)
print(type(text))

# Step 3: JSON text -> dictionary. Imagine this text came from an AI model.
reply = '{"mood": "angry", "urgent": true}'
answer = json.loads(reply)
print(answer["mood"])
if answer["urgent"]:
    print("Pass this one to a person now.")

# Step 4: save in a file, then read it back (no "s" this time: dump and load)
with open(ORDER_FILE, "w", encoding="utf-8") as file:
    json.dump(order, file, indent=2)

with open(ORDER_FILE, encoding="utf-8") as file:
    saved_order = json.load(file)
print(saved_order["items"])
print("First item:", saved_order["items"][0])
