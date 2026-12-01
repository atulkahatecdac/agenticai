# Tracing a LangGraph agent with OpenTelemetry, and viewing it in Jaeger.
# Each step becomes a "span": a timed box with a few facts attached.
#
# Start Jaeger first (Docker):
#   docker run -d --name jaeger --rm -p 16686:16686 -p 4318:4318 jaegertracing/all-in-one:latest
# Run this script, then open http://localhost:16686

import os
from typing import TypedDict
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor, ConsoleSpanExporter
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter

load_dotenv(override=True)
os.environ["OTEL_SDK_DISABLED"] = "false"   # some tools switch tracing off for the whole machine

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


# 1. Set up tracing: send every span to Jaeger, and print one line per span here too
def one_line(span):
    ms = (span.end_time - span.start_time) / 1_000_000
    return f"  span {span.name:<13} {ms:6.0f} ms  {dict(span.attributes)}\n"

provider = TracerProvider(resource=Resource.create({"service.name": "securelife-support-agent"}))
provider.add_span_processor(SimpleSpanProcessor(OTLPSpanExporter(endpoint="http://localhost:4318/v1/traces")))
provider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter(formatter=one_line)))
tracer = provider.get_tracer("support-agent")


# 2. The shared state
class SupportState(TypedDict):
    question: str
    topic: str
    answer: str


# 3. Node 1: what is the question about? (one span, with two facts)
def classify(state):
    with tracer.start_as_current_span("classify") as span:
        reply = llm.invoke(f"Reply with one word - claims, coverage or other: {state['question']}")
        topic = reply.content.strip().lower()
        span.set_attribute("topic", topic)
        span.set_attribute("tokens", reply.usage_metadata["total_tokens"])
        return {"topic": topic}


# 4. Node 2: answer it
def answer(state):
    with tracer.start_as_current_span("answer") as span:
        reply = llm.invoke(f"You are SecureLife's support agent. Answer in two sentences: {state['question']}")
        span.set_attribute("tokens", reply.usage_metadata["total_tokens"])
        return {"answer": reply.content}


# 5. Build the graph: classify -> answer
graph = StateGraph(SupportState)
graph.add_node("classify", classify)
graph.add_node("answer", answer)
graph.add_edge(START, "classify")
graph.add_edge("classify", "answer")
graph.add_edge("answer", END)
app = graph.compile()

# 6. Run it inside one parent span, so both node spans hang under it
question = "How long does it take for a claim to be reviewed?"
with tracer.start_as_current_span("support_turn") as span:
    span.set_attribute("model", "gpt-4o-mini")
    result = app.invoke({"question": question, "topic": "", "answer": ""})

print("\nAnswer:", result["answer"])

# 7. Send any spans still waiting, then look at them in Jaeger
provider.shutdown()
print("Open http://localhost:16686 -> Service: securelife-support-agent -> Find Traces")
