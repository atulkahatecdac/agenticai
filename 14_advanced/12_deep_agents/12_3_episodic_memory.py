# 12_3 - Episodic memory: remembering past cases.
# The agent keeps a store of past support tickets ("episodes"). For a new question
# it recalls the 2 most similar ones, answers with their help, and then stores
# the new case too - so the store grows as it works.

import chromadb
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# Step 1 - Fill the memory with past shop tickets
PAST_TICKETS = [
    "Customer: My laptop screen flickers after 3 months. | We: Under the 2-year warranty - sent a replacement screen.",
    "Customer: My new mouse double-clicks by itself, delivered 2 days ago. | We: Inside the 7-day return period - full refund.",
    "Customer: Mouse scroll wheel stopped after 2 months. | We: Return period over, but under the 6-month warranty - asked for a photo, shipped a replacement.",
    "Customer: I dropped my mobile and the screen cracked. | We: Physical damage is not covered - offered a paid repair.",
    "Customer: Some keyboard keys stick, bought 8 days ago. | We: Inside the 10-day return period - accepted the return.",
    "Customer: When will my refund arrive? | We: 5 to 7 working days after we inspect the returned item.",
    "Customer: Mobile battery drains fast after 6 months. | We: Under the 1-year warranty - replaced the battery.",
    "Customer: Can I return my laptop after 2 weeks? I changed my mind. | We: No - the return period is 7 days from delivery.",
    "Customer: My order has said Shipped for a week. | We: Checked with the courier and sent the tracking link.",
    "Customer: Wrong colour mouse delivered yesterday. | We: Inside the return period - sent the right colour and a return label.",
]
memory = chromadb.Client().create_collection("past_tickets")
memory.add(ids=[str(i) for i in range(len(PAST_TICKETS))], documents=PAST_TICKETS)
print("Past tickets in memory:", memory.count())


# Step 2 - Handle one question: recall -> answer -> remember
def handle(question):
    past = memory.query(query_texts=[question], n_results=2)["documents"][0]
    print("\nQUESTION:", question)
    for p in past:
        print("  recalled:", p)

    answer = llm.invoke("You are a support agent for our shop. Use these past cases as a guide. "
                        "Answer in two sentences.\n" + "\n".join(past) + f"\n\nCustomer: {question}").content
    print("ANSWER:", answer)

    memory.add(ids=[f"new-{memory.count()}"], documents=[f"Customer: {question} | We: {answer}"])
    print("Past tickets in memory:", memory.count())


# Step 3 - Two questions: the second one recalls the case we just stored
handle("Hi, I'm Asha Rao. My mouse was delivered on 20 November and has stopped working. What can you do?")
handle("Same as another customer: my mouse from last month just died. Can I get a new one?")
