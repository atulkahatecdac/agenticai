# Three ways to stay inside the context window (and keep the bill small)
# when a conversation or a document gets long:
#   1. windowing      - keep only the newest messages
#   2. summarisation  - squeeze the old messages into a short summary
#   3. chunking       - split a long document, handle each piece, combine the results

import tiktoken
from dotenv import load_dotenv
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage, trim_messages
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
encoding = tiktoken.get_encoding("o200k_base")      # the gpt-4o family's tokenizer

def count_tokens(messages):
    return sum(len(encoding.encode(m.content)) for m in messages)


# Step 1: a long support chat - the important facts are in the first two messages
history = [SystemMessage("You are a support agent for an online electronics shop."),
           HumanMessage("Hi, I'm Asha Rao. My order is 102, a wireless mouse."),
           AIMessage("Thanks Asha, I can see order 102 for the wireless mouse.")]
for i in range(1, 10):
    history += [HumanMessage(f"Question {i}: how do I set up feature {i} of the mouse?"),
                AIMessage(f"Feature {i} is set up in the settings app. " + "Follow the steps in the manual. " * 12)]
question = HumanMessage("Remind me - what is my name and my order number?")
print(f"Full chat: {len(history)} messages, {count_tokens(history)} tokens")

# Step 2: windowing - keep the newest messages that fit in 400 tokens
windowed = trim_messages(history, max_tokens=400, token_counter=count_tokens,
                         strategy="last", include_system=True, start_on="human")
print(f"\n--- 1. Windowing: {len(windowed)} messages, {count_tokens(windowed)} tokens ---")
print("Answer:", llm.invoke(windowed + [question]).content)

# Step 3: summarisation - one summary of the old messages, plus the newest four
old, recent = history[1:-4], history[-4:]
transcript = "\n".join(f"{m.type}: {m.content}" for m in old)
summary = llm.invoke("Summarise this support chat in 2 sentences. Keep every name, ID and number.\n\n"
                     + transcript).content
summarised = [history[0], SystemMessage("Earlier in the chat: " + summary)] + recent
print(f"\n--- 2. Summarisation: {len(summarised)} messages, {count_tokens(summarised)} tokens ---")
print("Summary:", summary)
print("Answer:", llm.invoke(summarised + [question]).content)

# Step 4: chunking - a long warranty document, summarised piece by piece, then combined
document = "\n".join(f"Section {i}: {product} has a {months}-month warranty. " + "Standard terms apply. " * 40
                     for i, (product, months) in enumerate([("Laptop", 24), ("Mobile", 12),
                                                             ("Keyboard", 12), ("Mouse", 6)], 1))
words = document.split()
chunks = [" ".join(words[i:i + 200]) for i in range(0, len(words), 200)]
print(f"\n--- 3. Chunking: a {len(encoding.encode(document))}-token document in {len(chunks)} chunks ---")
notes = [llm.invoke(f"In one line, list each product and its warranty months in:\n{chunk}").content
         for chunk in chunks]
print("Combined:", llm.invoke("Combine these notes into one short list of product -> months:\n"
                              + "\n".join(notes)).content)
