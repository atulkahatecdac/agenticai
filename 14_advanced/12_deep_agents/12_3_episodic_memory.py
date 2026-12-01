# Episodic memory: remembering past cases.
# The agent keeps a store of past support tickets ("episodes").
# For a new question it recalls the 2 most similar ones, answers with their help,
# and then stores this new case too - so the store grows as it works.

import os
import pandas as pd
import chromadb
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# 1. Fill the memory with past tickets (real support Q&A from 15_real/)
csv_path = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                        "..", "..", "15_real", "customer_support_qa_500.csv")
tickets = pd.read_csv(csv_path)
memory = chromadb.Client().create_collection("past_tickets")
memory.add(ids=[str(i) for i in range(len(tickets))],
           documents=[f"Customer asked: {q} | We answered: {a}" for q, a in zip(tickets.question, tickets.answer)])
print("Past tickets in memory:", memory.count())


# 2. Handle one question: recall -> answer -> remember
def handle(question):
    past = memory.query(query_texts=[question], n_results=2)["documents"][0]
    print("\nQUESTION:", question)
    for p in past:
        print("  recalled:", p[:110])

    answer = llm.invoke("You are a support agent. Use these past cases as a guide.\n"
                        + "\n".join(past) + f"\n\nCustomer: {question}").content
    print("ANSWER:", answer)

    memory.add(ids=[f"new-{memory.count()}"], documents=[f"Customer asked: {question} | We answered: {answer}"])
    print("Past tickets in memory:", memory.count())


# 3. Two questions - the second one can recall the first one's case
handle("My card keeps getting declined when I pay for my subscription, even though I have money.")
handle("My subscription payment is still being declined, same problem as before. What now?")
