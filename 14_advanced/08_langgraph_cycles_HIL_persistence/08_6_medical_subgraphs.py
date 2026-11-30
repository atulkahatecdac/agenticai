# Subgraphs: a graph used as a node inside a bigger graph.
#
#                      +--> medical_history (subgraph: load -> summarize) ----------+
#   START (patient) ---+                                                            +--> combine -> END
#                      +--> lab_analysis   (subgraph: load -> flag -> summarize) ---+
#
# Each subgraph is a normal StateGraph with its own small state. Once compiled,
# we add it to the main graph with add_node(), just like a function.
# The main graph's state has the same field names, so LangGraph passes the
# values in and out automatically. The two subgraphs write DIFFERENT fields,
# which is what lets them run in parallel safely.
#
# Teaching demo only - not a diagnostic tool.

import csv
import os
from typing import TypedDict

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.2)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PATIENT_FILE = os.path.join(BASE_DIR, "patient_data.csv")
LAB_FILE = os.path.join(BASE_DIR, "lab_results.csv")


# ==========================================
# SUBGRAPH 1: MEDICAL HISTORY (2 nodes)
# ==========================================
class HistoryState(TypedDict):
    patient_data: str
    history_summary: str


def load_history(state):
    print("[history] loading patient data")
    with open(PATIENT_FILE, encoding="utf-8") as f:
        return {"patient_data": f.read()}


def summarize_history(state):
    print("[history] summarizing")
    response = llm.invoke(f"Summarize this patient's history in 3 lines:\n{state['patient_data']}")
    return {"history_summary": response.content}


history = StateGraph(HistoryState)
history.add_node("load", load_history)
history.add_node("summarize", summarize_history)
history.add_edge(START, "load")
history.add_edge("load", "summarize")
history.add_edge("summarize", END)
history_app = history.compile()


# ==========================================
# SUBGRAPH 2: LAB ANALYSIS (3 nodes)
# ==========================================
class LabState(TypedDict):
    lab_data: str
    abnormal: str
    lab_summary: str


def load_labs(state):
    print("[labs] loading lab results")
    with open(LAB_FILE, encoding="utf-8") as f:
        return {"lab_data": f.read()}


def flag_abnormal(state):
    # Plain Python, no LLM: compare each result with its normal range
    flags = []
    with open(LAB_FILE, encoding="utf-8") as f:
        for row in csv.DictReader(f):
            value = float(row["Result"])
            if value < float(row["Normal Range Low"]) or value > float(row["Normal Range High"]):
                flags.append(f"{row['Test']} = {row['Result']} {row['Unit']}")
    print("[labs] abnormal:", flags)
    return {"abnormal": ", ".join(flags) or "none"}


def summarize_labs(state):
    print("[labs] summarizing")
    response = llm.invoke(
        f"Summarize these lab results in 3 lines. Abnormal values: {state['abnormal']}\n\n{state['lab_data']}"
    )
    return {"lab_summary": response.content}


labs = StateGraph(LabState)
labs.add_node("load", load_labs)
labs.add_node("flag", flag_abnormal)
labs.add_node("summarize", summarize_labs)
labs.add_edge(START, "load")
labs.add_edge("load", "flag")
labs.add_edge("flag", "summarize")
labs.add_edge("summarize", END)
labs_app = labs.compile()


# ==========================================
# MAIN GRAPH
# ==========================================
class MedicalState(TypedDict):
    patient_data: str
    history_summary: str
    lab_data: str
    abnormal: str
    lab_summary: str
    final_summary: str


def combine_results(state):
    print("[main] combining both summaries")
    prompt = f"""Write a brief clinical information summary for a doctor to review.

Patient history:
{state['history_summary']}

Laboratory results:
{state['lab_summary']}"""
    response = llm.invoke(prompt)
    return {"final_summary": response.content}


graph = StateGraph(MedicalState)

# A compiled subgraph is added exactly like a function node
graph.add_node("medical_history", history_app)
graph.add_node("lab_analysis", labs_app)
graph.add_node("combine", combine_results)

# Both subgraphs start together (parallel)...
graph.add_edge(START, "medical_history")
graph.add_edge(START, "lab_analysis")

# ...and combine waits for both to finish
graph.add_edge(["medical_history", "lab_analysis"], "combine")
graph.add_edge("combine", END)

app = graph.compile()


result = app.invoke({
    "patient_data": "",
    "history_summary": "",
    "lab_data": "",
    "abnormal": "",
    "lab_summary": "",
    "final_summary": "",
})

print("\nFINAL CLINICAL SUMMARY")
print(result["final_summary"])
