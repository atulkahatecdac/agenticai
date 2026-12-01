# Counting what an agent does over time, with Prometheus metrics.
# A trace (17_1) shows one run in detail. Metrics count all runs:
# how many, how slow, how many errors, how many tokens.
#
# 1. Start Prometheus + Grafana:  cd monitoring  then  docker compose up -d
# 2. Run this script (it answers 24 questions, one every 5 seconds)
# 3. Open Grafana at http://localhost:3000 -> Dashboards -> SecureLife Insurance Agent

import time
from typing import TypedDict
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from prometheus_client import Counter, Histogram, start_http_server

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# 1. The five numbers we count (the dashboard and alert rules use these names)
REQUESTS = Counter("securelife_agent_requests_total", "Questions answered", ["intent"])
NODE_TIME = Histogram("securelife_agent_node_duration_seconds", "Time per step", ["node"])
NODE_ERRORS = Counter("securelife_agent_node_errors_total", "Steps that failed", ["node"])
TOKENS = Counter("securelife_agent_llm_tokens_total", "Tokens used", ["node", "token_type"])
TURN_TIME = Histogram("securelife_agent_turn_duration_seconds", "Time per question")


# 2. A helper that times one step, counts its tokens, and counts it if it fails
def run_step(node, prompt):
    start = time.time()
    try:
        reply = llm.invoke(prompt)
    except Exception:
        NODE_ERRORS.labels(node=node).inc()
        raise
    NODE_TIME.labels(node=node).observe(time.time() - start)
    TOKENS.labels(node=node, token_type="input").inc(reply.usage_metadata["input_tokens"])
    TOKENS.labels(node=node, token_type="output").inc(reply.usage_metadata["output_tokens"])
    return reply.content


# 3. The same two-step agent as 17_1
class SupportState(TypedDict):
    question: str
    intent: str
    answer: str

def classify(state):
    intent = run_step("classify", "Reply with one word - claims, coverage or other: " + state["question"])
    return {"intent": intent.strip().lower()}

def answer(state):
    return {"answer": run_step("answer", "You are SecureLife's support agent. Answer briefly: " + state["question"])}

graph = StateGraph(SupportState)
graph.add_node("classify", classify)
graph.add_node("answer", answer)
graph.add_edge(START, "classify")
graph.add_edge("classify", "answer")
graph.add_edge("answer", END)
app = graph.compile()

# 4. Show the numbers at http://localhost:8000/metrics (Prometheus reads them from there)
start_http_server(8000)

# 5. Answer questions for about two minutes, so the charts have something to show
questions = [
    "How long does it take for a claim to be reviewed?",
    "Is my pre-existing diabetes covered after 3 years?",
    "What are your office hours?",
]
for i in range(24):
    question = questions[i % len(questions)]
    start = time.time()
    result = app.invoke({"question": question, "intent": "", "answer": ""})
    TURN_TIME.observe(time.time() - start)
    REQUESTS.labels(intent=result["intent"]).inc()
    print(f"{i + 1:2}. [{result['intent']}] {question}")
    time.sleep(5)

print("Done. Metrics stay up for 90 more seconds - look at Grafana now.")
time.sleep(90)
