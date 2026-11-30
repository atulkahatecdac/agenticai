"""Testing a LangGraph graph - no API key, no network.

Run from 14_advanced/07_langgraph, either way:
    python 07_7_testing_nodes_in_isolation.py
    pytest -q 07_7_testing_nodes_in_isolation.py

The trick: the LLM is passed IN to the node instead of being created inside it.
In a test we pass a fake LLM that returns a reply we choose.
"""
import sys
from functools import partial
from typing import TypedDict

from langchain_core.language_models.fake_chat_models import FakeListChatModel
from langgraph.graph import StateGraph, START, END

CATEGORIES = ("refund", "technical", "general")

REPLIES = {
    "refund": "Your refund request has been passed to our billing team.",
    "technical": "Please restart the app; if that fails, our support team will call you.",
    "general": "Thanks for writing in - a colleague will reply within a day.",
}


class TicketState(TypedDict):
    message: str
    category: str
    reply: str


# NODE 1: the LLM picks a category. The LLM is a parameter.
def classify(state, llm):
    label = llm.invoke(
        f"Reply with one word - refund, technical or general - for this ticket:\n{state['message']}"
    ).content.strip().lower()
    if label not in CATEGORIES:          # never trust the LLM's label blindly
        label = "general"
    return {"category": label}


# NODE 2: a fixed reply for the category (no LLM)
def reply(state):
    return {"reply": REPLIES[state["category"]]}


def build_graph(llm):
    graph = StateGraph(TicketState)
    node = partial(classify, llm=llm)   # give it the LLM
    graph.add_node("classify", node)
    graph.add_node("reply", reply)
    graph.add_edge(START, "classify")
    graph.add_edge("classify", "reply")
    graph.add_edge("reply", END)
    return graph.compile()


# =====================================================================
# TEST 1: one node on its own, with a fake LLM
# =====================================================================
def test_classify_falls_back_on_an_unexpected_label():
    fake_llm = FakeListChatModel(responses=["Billing"])      # not one of our categories
    result = classify({"message": "hi"}, fake_llm)
    assert result == {"category": "general"}


# =====================================================================
# TEST 2: the whole graph, with a fake LLM
# =====================================================================
def test_whole_graph_handles_a_technical_ticket():
    fake_llm = FakeListChatModel(responses=["technical"])
    app = build_graph(fake_llm)
    result = app.invoke({"message": "The app crashes on login", "category": "", "reply": ""})
    assert result["category"] == "technical"
    assert result["reply"] == REPLIES["technical"]


if __name__ == "__main__":
    import pytest
    sys.exit(pytest.main(["-v", "-p", "no:cacheprovider", __file__]))
