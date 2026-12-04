# 12_4 - Learning from mistakes.
# After each answer, a judge checks it against our real FAQ (which the agent never sees).
# Only when the answer was wrong does the agent store a lesson: the correct fact.
# The NEXT similar question recalls that lesson and gets it right.

import warnings
from pathlib import Path
import chromadb
from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

load_dotenv(override=True)
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
lessons = chromadb.Client().create_collection("lessons")

# Step 1 - The real policy: our FAQ from module 10. Only the judge sees it.
FAQ = (Path(__file__).parent.parent / "10_mcp" / "data" / "product_faq.txt").read_text(encoding="utf-8")


# Step 2 - What the judge returns
class Grade(BaseModel):
    score: int              # 1-10; 7+ only if the exact correct fact is given
    correct_fact: str       # the fact the answer should have given, or "" if it was right


# Step 3 - Answer -> grade -> store a lesson only if it was wrong
def handle(question):
    found = lessons.query(query_texts=[question], n_results=1)["documents"][0] if lessons.count() else []
    answer = llm.invoke("You are a support agent for our shop. Answer in one or two sentences.\n"
                        f"Lessons from past mistakes: {found or 'none yet'}\nCustomer: {question}").content
    grade = llm.with_structured_output(Grade).invoke(
        "Grade this answer against the FAQ. 7+ only if it states the exact correct fact.\n"
        f"FAQ: {FAQ}\nQuestion: {question}\nAnswer: {answer}")

    print(f"\nQ: {question}\n   lessons used: {found or 'none'}\n   A: {answer}\n   score: {grade.score}/10")
    if grade.score < 7 and grade.correct_fact:
        lessons.add(ids=[str(lessons.count())], documents=[grade.correct_fact])
        print("   LESSON STORED:", grade.correct_fact)


# Step 4 - Two similar questions: the first is likely wrong, the second uses the lesson
handle("How long is the warranty on a mouse?")
handle("My mouse is 8 months old and has broken. Is it still under warranty?")
