# Prompt regression testing: did the new prompt do better or worse?
#
# Same dataset, same judge, two prompts:
#   v1: no policy - the bot answers from general knowledge
#   v2: the policy is pasted into the prompt
# Each run is a separate experiment, so LangSmith can show them side by side.
#
# Run 09_3 first. Then in LangSmith: Datasets & Experiments -> agenticai-09-support-bot
# -> tick both experiments -> Compare.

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


# PROMPT V1: no policy
def predict_v1(inputs):
    prompt = f"You are a customer support assistant. Answer briefly.\n\nCustomer: {inputs['question']}"
    return {"answer": bot_llm.invoke(prompt).content}


# PROMPT V2: with the policy
def predict_v2(inputs):
    prompt = f"""You are a customer support assistant. Answer briefly, using ONLY this policy.
If information is missing, ask for it.

Policy:
{POLICY}

Customer: {inputs['question']}"""
    return {"answer": bot_llm.invoke(prompt).content}


# The same LLM judge as in 09_4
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


def count_correct(results):
    scores = [row["evaluation_results"]["results"][0].score for row in results]
    return f"{sum(scores)}/{len(scores)}"


results_v1 = evaluate(predict_v1, data=DATASET_NAME, evaluators=[correct], experiment_prefix="prompt-v1")
results_v2 = evaluate(predict_v2, data=DATASET_NAME, evaluators=[correct], experiment_prefix="prompt-v2")

print(f"\nPrompt v1 (no policy):   {count_correct(results_v1)} correct")
print(f"Prompt v2 (with policy): {count_correct(results_v2)} correct")
