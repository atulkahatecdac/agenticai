# Scoring the bot automatically: a rule check and an LLM judge.
#
# evaluate() runs the bot on every question in the dataset (from 09_3),
# then passes each answer to our two evaluators:
#   is_short - a RULE: free, instant, but blind to meaning
#   correct  - an LLM JUDGE: compares the answer with the expected one
# The judge is a stronger model (gpt-4o) than the bot (gpt-4o-mini).
#
# Run 09_3 first. Results appear in LangSmith under the dataset's Experiments tab.

import os
import warnings

from dotenv import load_dotenv
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langsmith import evaluate

from support_bot import DATASET_NAME, POLICY

load_dotenv(override=True)
os.environ["LANGSMITH_PROJECT"] = "agenticai-09-langsmith-demo"
warnings.filterwarnings("ignore", category=UserWarning)   # hide a harmless Pydantic warning

bot_llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
judge_llm = ChatOpenAI(model="gpt-4o", temperature=0)


# The bot under test
def predict(inputs):
    prompt = f"""You are a customer support assistant. Answer using ONLY this policy.
If information is missing, ask for it.

Policy:
{POLICY}

Customer: {inputs['question']}"""
    return {"answer": bot_llm.invoke(prompt).content}


# EVALUATOR 1: a rule
def is_short(outputs):
    return len(outputs["answer"].split()) <= 60


# EVALUATOR 2: an LLM judge
class Verdict(BaseModel):
    correct: bool
    reason: str


judge = judge_llm.with_structured_output(Verdict)


def correct(inputs, outputs, reference_outputs):
    prompt = f"""Does the bot's answer mean the same as the expected answer?
Different wording is fine. A wrong rule or a missing condition is not.

Question: {inputs['question']}
Expected answer: {reference_outputs['answer']}
Bot's answer: {outputs['answer']}"""
    verdict = judge.invoke(prompt)
    return {"score": verdict.correct, "comment": verdict.reason}


results = evaluate(
    predict,
    data=DATASET_NAME,
    evaluators=[is_short, correct],
    experiment_prefix="judge",
)

for row in results:
    scores = {r.key: r.score for r in row["evaluation_results"]["results"]}
    print("\nQ:", row["example"].inputs["question"])
    print("A:", row["run"].outputs["answer"])
    print("   correct:", scores["correct"], "| short:", scores["is_short"])
