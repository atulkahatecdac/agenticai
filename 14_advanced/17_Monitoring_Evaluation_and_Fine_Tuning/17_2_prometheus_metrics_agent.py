# Counting what an agent does over time, with Prometheus metrics.
# A trace (17_1) shows one run in detail. Metrics count all runs:
# how many, how slow, how many errors, how many tokens.
#
# Step 1: Start Prometheus + Grafana:  cd monitoring  then  docker compose up -d
# Step 2: Run this script (it answers 24 questions, one every 5 seconds)
# Step 3: Open Grafana at http://localhost:3000 -> Dashboards -> Shop Support Agent

import time
from pathlib import Path
from typing import TypedDict
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from prometheus_client import Counter, Histogram, start_http_server

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# The shop's product FAQ (from module 10)
FAQ = (Path(__file__).parent.parent / "10_mcp" / "data" / "product_faq.txt").read_text(encoding="utf-8")

# Step 1: The five numbers we count (the dashboard and alert rules use these names)
REQUESTS = Counter("shop_agent_requests_total", "Questions answered", ["intent"])
NODE_TIME = Histogram("shop_agent_node_duration_seconds", "Time per step", ["node"])
NODE_ERRORS = Counter("shop_agent_node_errors_total", "Steps that failed", ["node"])
TOKENS = Counter("shop_agent_llm_tokens_total", "Tokens used", ["node", "token_type"])
TURN_TIME = Histogram("shop_agent_turn_duration_seconds", "Time per question")


# Step 2: A helper that times one step, counts its tokens, and counts it if it fails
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


# Step 3: The same two-step agent as 17_1
class SupportState(TypedDict):
    question: str
    intent: str
    answer: str

def classify(state):
    intent = run_step("classify", "Reply with one word - refund, warranty, delivery or other: " + state["question"])
    return {"intent": intent.strip().lower()}

def answer(state):
    prompt = f"You are the shop's support agent. Using this FAQ, answer briefly.\n{FAQ}\nQuestion: {state['question']}"
    return {"answer": run_step("answer", prompt)}

graph = StateGraph(SupportState)
graph.add_node("classify", classify)
graph.add_node("answer", answer)
graph.add_edge(START, "classify")
graph.add_edge("classify", "answer")
graph.add_edge("answer", END)
app = graph.compile()

# Step 4: Show the numbers at http://localhost:8000/metrics (Prometheus reads them from there)
start_http_server(8000)

# Step 5: Answer questions for about two minutes, so the charts have something to show
questions = [
    "My mouse stopped clicking after 3 weeks. Can I get it fixed?",
    "How many days do I have to return a keyboard?",
    "Do you sell gift cards?",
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
