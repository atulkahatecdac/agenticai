# RAGAS: score a RAG pipeline with numbers instead of eyeballing it.
#
#   Faithfulness      - is every claim in the answer backed by the context?
#   Answer relevancy  - does the answer address the question asked?
#   Context precision - how much of what was retrieved was useful?
#   Context recall    - did retrieval find everything the reference answer needs?
#
# Change the retriever, prompt or top-k, run again, and compare the numbers.

from dotenv import load_dotenv
from openai import AsyncOpenAI, OpenAI
from ragas.embeddings import HuggingFaceEmbeddings
from ragas.llms import llm_factory
from ragas.metrics.collections import AnswerRelevancy, ContextPrecisionWithoutReference, ContextRecall, Faithfulness

from policy_kb import search

load_dotenv(override=True)

client = OpenAI()

# The RAGAS judge (ragas calls it asynchronously, so it needs an AsyncOpenAI client)
judge = llm_factory(model="gpt-4o-mini", provider="openai", client=AsyncOpenAI())
embeddings = HuggingFaceEmbeddings(model="sentence-transformers/all-MiniLM-L6-v2")


# The RAG pipeline we are testing: retrieve 3 chunks, answer from them
def rag(question):
    contexts = search(question, k=3)
    answer = client.responses.create(
        model="gpt-4o-mini",
        instructions="You are an insurance assistant. Answer using ONLY the context. Keep it short.",
        input="Context:\n" + "\n".join(contexts) + f"\n\nQuestion: {question}",
    ).output_text
    return answer, contexts


question = ("What documents are needed for a cashless health insurance claim at a network hospital, "
            "and within what time must hospitalisation be intimated to the insurer?")

# The answer we expect, written by a person from the knowledge base
reference = ("Submit a pre-authorisation form to the Third Party Administrator (TPA). Intimate "
             "within 24 hours for an emergency admission. The TPA checks the bills and settles "
             "with the hospital and the insurer.")

answer, contexts = rag(question)

print("QUESTION:", question)
print("\nRETRIEVED:\n" + "\n".join(f"  - {c}" for c in contexts))
print("\nANSWER:", answer)

print("\nSCORES (0 to 1):")
print("  faithfulness     ", round(Faithfulness(llm=judge).score(
    user_input=question, response=answer, retrieved_contexts=contexts).value, 2))
print("  answer relevancy ", round(AnswerRelevancy(llm=judge, embeddings=embeddings).score(
    user_input=question, response=answer).value, 2))
print("  context precision", round(ContextPrecisionWithoutReference(llm=judge).score(
    user_input=question, response=answer, retrieved_contexts=contexts).value, 2))
print("  context recall   ", round(ContextRecall(llm=judge).score(
    user_input=question, retrieved_contexts=contexts, reference=reference).value, 2))
