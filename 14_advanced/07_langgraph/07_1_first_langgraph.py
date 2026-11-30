from typing import TypedDict
from langchain_openai import ChatOpenAI
from langgraph.graph import START, END, StateGraph
from dotenv import load_dotenv

load_dotenv(override=True)

# Initialize our LLM
llm = ChatOpenAI(model="gpt-4o-mini")

# Define our state object
class UserMessageState(TypedDict):
    message: str
    sentiment: str

# Node 1: Take the user input
def get_user_input(state: UserMessageState):
    user_input = input("Type a message: ")
    return {"message": user_input}

# Node 2: Analyze the sentiment
def analyze_user_sentiment(state: UserMessageState):
    prompt = f"""
    Analyze this message for its sentiment. Classify it as Positive, Negative, Neutral, Unknown.

    Message: {state['message']}

    Return only the sentiment and no other information.
    """

    response = llm.invoke(prompt)
    return {"sentiment": response.content}

# Create a graph
graph_builder = StateGraph(UserMessageState)

# Add nodes
graph_builder.add_node("get_user_input", get_user_input)
graph_builder.add_node("analyze_user_sentiment", analyze_user_sentiment)

# Add edges to connect the nodes
graph_builder.add_edge(START, "get_user_input")
graph_builder.add_edge("get_user_input", "analyze_user_sentiment")
graph_builder.add_edge("analyze_user_sentiment", END)

# Compile the graph
app = graph_builder.compile()

# Run/execute the graph
result = app.invoke({
    "message": "",
    "sentiment": ""
})

# Print result/outcome
print("Sentiment: ", result["sentiment"])
