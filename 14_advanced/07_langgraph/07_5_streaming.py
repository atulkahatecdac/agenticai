# Watching a graph while it runs (streaming), using the routing graph from 07_2.
# Two ways to stream:
#   1. stream_mode="updates"  - one message each time a node finishes
#   2. stream_mode="messages" - the LLM's words, as it writes them

import importlib

routing = importlib.import_module("07_2_routing_graph")   # the name starts with a digit
app = routing.app

start = {"message": "My order 103 hasn't arrived yet. Where is it?", "topic": "", "reply": ""}

# Step 1: one update per node - print each node's changes as soon as it is done
print("--- 1. One update per node ---")
for update in app.stream(start, stream_mode="updates"):
    for node, changes in update.items():
        print(f"[{node} finished]", changes)

# Step 2: word by word - print the specialist's reply as it is written
print("\n--- 2. The LLM's words, live ---")
for chunk, info in app.stream(start, stream_mode="messages"):
    if info["langgraph_node"] == "delivery":
        print(chunk.content, end="", flush=True)
print()
