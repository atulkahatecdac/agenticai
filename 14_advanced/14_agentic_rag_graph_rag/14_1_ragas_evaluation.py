# 14_1 - RAGAS: score a RAG answer with numbers instead of "looks fine to me".
# We run the same shop RAG twice - finding 1 statement, then 3 - and let RAGAS
# score both. The numbers show what changed, and whether search or answer is weak.

from dotenv import load_dotenv
from openai import AsyncOpenAI, OpenAI
from ragas.embeddings import OpenAIEmbeddings
from ragas.llms import llm_factory
from ragas.metrics.collections import AnswerRelevancy, ContextPrecisionWithoutReference, ContextRecall, Faithfulness

from shop_kb import search

load_dotenv(override=True)

client = OpenAI()

# Step 1 - The RAGAS marker: an LLM, plus embeddings for the relevancy score
judge = llm_factory(model="gpt-4o-mini", provider="openai", client=AsyncOpenAI())
embeddings = OpenAIEmbeddings(client=AsyncOpenAI(), model="text-embedding-3-small")


# Step 2 - The RAG we are testing: find k statements, answer from them
def rag(question, k):
    found = search(question, k=k)
    answer = client.responses.create(
        model="gpt-4o-mini",
        instructions="You answer shop customers using ONLY the context. Keep it short.",
        input="Context:\n" + "\n".join(found) + f"\n\nQuestion: {question}",
    ).output_text
    return answer, found


# Step 3 - One question, and the answer a person wrote from the help centre
question = "What is the warranty on a mouse, and when are refunds processed?"
reference = ("Mice have a 6-month warranty from delivery. Refunds are processed within 5 to 7 "
             "working days after the returned product is inspected.")

# Step 4 - Run the RAG with k=1 and k=3, and score both
for k in [1, 3]:
    answer, found = rag(question, k)
    print(f"\n--- Find {k} statement(s) ---")
    print("FOUND:\n" + "\n".join(f"  - {s}" for s in found))
    print("ANSWER:", answer)
    print("SCORES (0 to 1):")
    print("  faithfulness     ", round(Faithfulness(llm=judge).score(
        user_input=question, response=answer, retrieved_contexts=found).value, 2))
    print("  answer relevancy ", round(AnswerRelevancy(llm=judge, embeddings=embeddings).score(
        user_input=question, response=answer).value, 2))
    print("  context precision", round(ContextPrecisionWithoutReference(llm=judge).score(
        user_input=question, response=answer, retrieved_contexts=found).value, 2))
    print("  context recall   ", round(ContextRecall(llm=judge).score(
        user_input=question, retrieved_contexts=found, reference=reference).value, 2))
