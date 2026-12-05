# Testing a graph - no API key, no internet.
# The trick: the LLM is passed IN to the node, instead of being created inside it.
# In a test we pass a fake LLM that always gives the reply we choose.
#
# Run it:  python 07_6_testing_a_node.py     (or:  pytest -q 07_6_testing_a_node.py)

from typing import TypedDict
import pytest
from langchain_core.language_models.fake_chat_models import FakeListChatModel
from langgraph.graph import StateGraph, START, END

CATEGORIES = ["refund", "technical", "general"]
REPLIES = {
    "refund": "Your refund request has been passed to our billing team.",
    "technical": "Please try it on another USB port; if that fails, our support team will call you.",
    "general": "Thanks for writing in - a colleague will reply within a day.",
}


# 1. The state
class TicketState(TypedDict):
    message: str
    category: str
    reply: str


# 2. Node 1: the LLM picks a category. The LLM comes in as a parameter.
def classify(state, llm):
    label = llm.invoke(f"Reply with one word - refund, technical or general:\n{state['message']}").content
    label = label.strip().lower()
    if label not in CATEGORIES:          # never trust the LLM's label blindly
        label = "general"
    return {"category": label}


# 3. Node 2: a fixed reply for the category (no LLM)
def reply(state):
    return {"reply": REPLIES[state["category"]]}


# 4. Build the graph for a given LLM (a real one in the app, a fake one in tests)
def build_graph(llm):
    graph = StateGraph(TicketState)
    graph.add_node("classify", lambda state: classify(state, llm))
    graph.add_node("reply", reply)
    graph.add_edge(START, "classify")
    graph.add_edge("classify", "reply")
    graph.add_edge("reply", END)
    return graph.compile()


# 5. Test 1: one node on its own - an unexpected label falls back to "general"
def test_classify_falls_back_on_an_unexpected_label():
    fake_llm = FakeListChatModel(responses=["Billing"])
    assert classify({"message": "hi"}, fake_llm) == {"category": "general"}


# 6. Test 2: the whole graph, with a fake LLM that answers "technical"
def test_whole_graph_handles_a_technical_ticket():
    fake_llm = FakeListChatModel(responses=["technical"])
    result = build_graph(fake_llm).invoke({"message": "My new keyboard types the wrong letters", "category": "", "reply": ""})
    assert result["reply"] == REPLIES["technical"]


# 7. Run the tests
if __name__ == "__main__":
    pytest.main(["-v", "-p", "no:cacheprovider", __file__])
