# A/B testing: which of two good answers do customers prefer?
#
# 09_5 asked "is the answer correct?". Here both versions use the policy, so both
# are correct - the question is which STYLE is better:
#   A: short and direct
#   B: warm and friendly
# We run each as an experiment, then evaluate_comparative() shows the judge
# both answers for the same question and asks it to pick one.
#
# Run 09_3 first.

import os
import time

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langsmith import evaluate
from langsmith.evaluation import evaluate_comparative

from support_bot import DATASET_NAME, POLICY

load_dotenv(override=True)
os.environ["LANGSMITH_PROJECT"] = "agenticai-09-langsmith-demo"

bot_llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
judge_llm = ChatOpenAI(model="gpt-4o", temperature=0)


def answer(question, style):
    prompt = f"""You are a customer support assistant. Answer using ONLY this policy. {style}

Policy:
{POLICY}

Customer: {question}"""
    return bot_llm.invoke(prompt).content


def predict_a(inputs):
    return {"answer": answer(inputs["question"], "Reply in one short sentence.")}


def predict_b(inputs):
    return {"answer": answer(inputs["question"], "Be warm and friendly, in 2-3 sentences.")}


# The judge sees BOTH answers and picks one
def preference(runs, example):
    run_a, run_b = runs
    prompt = f"""A customer asked: {example.inputs['question']}

Answer A: {run_a.outputs['answer']}

Answer B: {run_b.outputs['answer']}

Which answer would the customer prefer? Reply with one letter: A or B."""
    winner = judge_llm.invoke(prompt).content.strip().upper()[:1]
    if winner == "A":
        return {"key": "preference", "scores": {run_a.id: 1, run_b.id: 0}}
    return {"key": "preference", "scores": {run_a.id: 0, run_b.id: 1}}


results_a = evaluate(predict_a, data=DATASET_NAME, experiment_prefix="ab-short")
results_b = evaluate(predict_b, data=DATASET_NAME, experiment_prefix="ab-friendly")

time.sleep(5)   # give LangSmith a moment to store both experiments

comparison = evaluate_comparative(
    (results_a.experiment_name, results_b.experiment_name),
    evaluators=[preference],
)

a_wins = b_wins = 0
for row in comparison:
    run_a, run_b = row["evaluation_results"]["runs"]
    scores = row["evaluation_results"]["feedback.preference"].scores
    a_wins += scores[run_a.id]
    b_wins += scores[run_b.id]

print(f"\nA (short) won {a_wins} times, B (friendly) won {b_wins} times.")
