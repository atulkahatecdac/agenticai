from typing import TypedDict
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from dotenv import load_dotenv

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini")


# ==================================
# SUBGRAPH 1: MEDICAL HISTORY
# ==================================

class HistoryState(TypedDict):
    patient_data: str
    history_summary: str


def load_history(state):
    return {
        "patient_data": "Patient is 65 years old. Has a history of diabetes."
    }


def summarize_history(state):
    response = llm.invoke(
        f"Summarize this patient history in two lines: {state['patient_data']}"
    )
    return {"history_summary": response.content}


history = StateGraph(HistoryState)

history.add_node("load", load_history)
history.add_node("summarize", summarize_history)

history.add_edge(START, "load")
history.add_edge("load", "summarize")
history.add_edge("summarize", END)

history_app = history.compile()


# ==================================
# SUBGRAPH 2: LAB ANALYSIS
# ==================================

class LabState(TypedDict):
    lab_data: str
    lab_summary: str


def load_labs(state):
    return {
        "lab_data": "Blood glucose: 180 mg/dL. Cholesterol: 190 mg/dL."
    }


def summarize_labs(state):
    response = llm.invoke(
        f"Summarize these lab results in two lines: {state['lab_data']}"
    )
    return {"lab_summary": response.content}


labs = StateGraph(LabState)

labs.add_node("load", load_labs)
labs.add_node("summarize", summarize_labs)

labs.add_edge(START, "load")
labs.add_edge("load", "summarize")
labs.add_edge("summarize", END)

labs_app = labs.compile()


# ==================================
# MAIN GRAPH
# ==================================

class MedicalState(TypedDict):
    patient_data: str
    history_summary: str
    lab_data: str
    lab_summary: str
    final_summary: str


def combine(state):
    response = llm.invoke(
        f"""
        Prepare a brief summary using the following information.

        Medical history:
        {state['history_summary']}

        Lab results:
        {state['lab_summary']}
        """
    )

    return {"final_summary": response.content}


graph = StateGraph(MedicalState)

# Add compiled subgraphs as nodes
graph.add_node("history", history_app)
graph.add_node("labs", labs_app)
graph.add_node("combine", combine)

# Run both subgraphs in parallel
graph.add_edge(START, "history")
graph.add_edge(START, "labs")

# Wait for both subgraphs before combining
graph.add_edge(["history", "labs"], "combine")

graph.add_edge("combine", END)

app = graph.compile()


result = app.invoke({
    "patient_data": "",
    "history_summary": "",
    "lab_data": "",
    "lab_summary": "",
    "final_summary": ""
})

print(result["final_summary"])
