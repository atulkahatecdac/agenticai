# Learning from mistakes.
# After each answer, a judge checks it against the real policy (which the agent never sees).
# Only when the answer was wrong does the agent store a lesson: the correct fact.
# The NEXT similar question recalls that lesson and gets it right.

import os
import pandas as pd
import chromadb
import warnings
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
lessons = chromadb.Client().create_collection("lessons")

# 1. The real policy - only the judge sees it (two answers from 15_real's support data)
csv_path = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                        "..", "..", "15_real", "customer_support_qa_500.csv")
policy = pd.read_csv(csv_path).set_index("question")["answer"]
POLICY = (policy["How long does a refund take to appear on my statement?"] + "\n"
          + policy["Why is my account locked after failed login attempts?"])


# 2. What the judge returns
class Grade(BaseModel):
    score: int              # 1-10; 7+ only if the exact correct fact is given
    correct_fact: str       # the fact the answer should have given, or "" if it was right


# 3. Answer -> grade -> store a lesson only if it was wrong
def handle(question):
    found = lessons.query(query_texts=[question], n_results=1)["documents"][0] if lessons.count() else []
    answer = llm.invoke("You are a support agent. Answer in one or two sentences.\n"
                        f"Lessons from past mistakes: {found or 'none yet'}\nCustomer: {question}").content
    grade = llm.with_structured_output(Grade).invoke(
        "Grade this answer against the policy. 7+ only if it states the exact correct fact.\n"
        f"Policy: {POLICY}\nQuestion: {question}\nAnswer: {answer}")

    print(f"\nQ: {question}\n   lessons used: {found or 'none'}\n   A: {answer}\n   score: {grade.score}/10")
    if grade.score < 7 and grade.correct_fact:
        lessons.add(ids=[str(lessons.count())], documents=[grade.correct_fact])
        print("   LESSON STORED:", grade.correct_fact)


# 4. Two similar questions: the first is likely wrong, the second uses the lesson
handle("How long will it take for my refund to show up?")
handle("I asked for a refund 3 days ago and can't see it yet - should I worry?")
