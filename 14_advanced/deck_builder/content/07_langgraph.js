const M = "07_langgraph/";

module.exports = {
  section: "Module 07 – LangGraph",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 07",
      title: "LangGraph",
      subtitle: "Draw your LLM app as boxes and arrows: shared data, steps that update it, and arrows that pick the next step",
      goals: [
        { icon: "FaCodeCompare", title: "Know when to use LangGraph", text: "and how it differs from a plain LangChain chain" },
        { icon: "FaDiagramProject", title: "Build a graph", text: "shared data, steps, arrows – then compile and run" },
        { icon: "FaRoute", title: "Let the graph choose", text: "an arrow that picks the next step from the data" },
        { icon: "FaBug", title: "Watch, stream and test", text: "chat graphs, streaming, Studio, tests without an API key" },
      ],
      agenda: [
        "Why LangGraph",
        "State, nodes and edges",
        "Shared state with TypedDict",
        "Your first graph",
        "Letting the graph choose (conditional edges)",
        "Chat graphs (message state)",
        "Streaming and LangGraph Studio",
        "Testing a node",
      ],
    },
    {
      kind: "explainer",
      title: "Why LangGraph?",
      demo: "Concept",
      split: [1, 1.2],
      what: "A LangChain chain runs its steps in a straight line. LangGraph lets steps branch, loop and share data – using LangChain inside each step.",
      flow: [
        { icon: "FaArrowRight", label: "Chain: A → B → C" },
        { icon: "FaCodeBranch", label: "Graph: choose, loop, pause" },
      ],
      why: [
        "Real tasks need decisions and retries.",
        "Every step sees the same shared data.",
        "Human approval and saving progress are built in.",
      ],
      whyTitle: "Why a graph?",
      exampleTitle: "Side by side",
      right: [
        { type: "table", size: 10.5, widths: [1.2, 1.8, 2.0], head: ["", "LangChain", "LangGraph"], rows: [
          ["Steps", "One or a few, in order", "Many, with branches and loops"],
          ["Data", "Passed along the chain", "One shared state for all steps"],
          ["Control", "Fixed in advance", "Decided while running"],
          ["Good for", "Chatbots, document Q&A", "Multi-step and multi-agent apps"],
        ] },
      ],
      takeaway: "A straight line? Use a chain. Decisions or loops? Use a graph.",
    },
    {
      kind: "explainer",
      title: "State, Nodes and Edges",
      demo: "Concept",
      what: "Every LangGraph app has the same three parts: the data everyone shares, the steps that change it, and the arrows between the steps.",
      flow: [
        { icon: "FaDatabase", label: "State: shared data" },
        { icon: "FaCircleDot", label: "Node: one step" },
        { icon: "FaArrowRight", label: "Edge: what's next" },
      ],
      whyTitle: "In plain words",
      why: [
        "**State** – a dictionary every step can read and update.",
        "**Node** – a Python function: state in, changes out.",
        "**Edge** – \"after this step, go there\". It can also choose.",
      ],
      exampleTitle: "Example: \"Price of INFY today?\"",
      trace:
`state:  { question: "Price of INFY today?",
          results: [] }
node:   search      -> results: [3 pages]
edge:   enough results?  yes -> summarise
                          no  -> search again
node:   summarise   -> answer: "INFY closed at ..."`,
      takeaway: "State is the data, nodes are the steps, edges are the arrows.",
    },
    {
      kind: "explainer",
      title: "Describing the Shared State",
      demo: "Concept",
      split: [1, 1.15],
      what: "You list the fields of the state once, with their types. Then every node knows what it can read and update.",
      whyTitle: "Good to know",
      why: [
        "A node returns only the fields it changed.",
        "LangGraph merges those changes into the full state.",
        "TypedDict only describes the fields; it doesn't check them.",
        "Need checking (e.g. API input)? Use a Pydantic model.",
      ],
      exampleTitle: "Example: a bank transfer",
      code:
`class BankState(TypedDict):
    customer_id: str
    balance: float
    transfer_amount: float
    transaction_id: str

def debit(state):
    new = state["balance"] - state["transfer_amount"]
    return {"balance": new}     # only what changed`,
      takeaway: "Design the state first – it's the contract between nodes.",
    },
    {
      kind: "explainer",
      title: "Your First Graph",
      demo: M + "07_1_first_langgraph.py",
      split: [1, 1.45],
      what: "Two steps in a line: read a message from the user, then ask an LLM how it sounds.",
      flow: [
        { icon: "FaKeyboard", label: "Read a message" },
        { icon: "FaRobot", label: "LLM finds the sentiment" },
      ],
      whyTitle: "Four moves",
      why: [
        "1. Describe the state.",
        "2. Add the nodes.",
        "3. Connect them with edges.",
        "4. compile(), then invoke().",
      ],
      exampleTitle: "The code (condensed)",
      code:
`class UserMessageState(TypedDict):
    message: str
    sentiment: str

graph = StateGraph(UserMessageState)
graph.add_node("get_user_input", get_user_input)
graph.add_node("analyze_user_sentiment", analyze_user_sentiment)
graph.add_edge(START, "get_user_input")
graph.add_edge("get_user_input", "analyze_user_sentiment")
graph.add_edge("analyze_user_sentiment", END)

app = graph.compile()
result = app.invoke({"message": "", "sentiment": ""})`,
      codeSize: 9,
      terms: "Run it: type \"The demo crashed twice today\" → **Sentiment: negative**.",
      takeaway: "Describe the state, add nodes, connect them, compile, run.",
    },
    {
      kind: "explainer",
      title: "Letting the Graph Choose",
      demo: M + "07_3_stock_news_sentiment_graph.py",
      split: [1, 1.1],
      what: "A conditional edge calls a small function after a node. The function reads the state and names the next node.",
      flow: [
        { icon: "FaNewspaper", label: "Fetch news" },
        { icon: "FaScaleBalanced", label: "Good or bad?" },
        { icon: "FaRoute", label: "Pick an ending" },
      ],
      why: [
        "Loan approved? → send the papers. Rejected? → explain why.",
        "Enough balance? → transfer. Not enough? → decline.",
        "Logged in? → continue. Not? → ask again.",
      ],
      exampleTitle: "Example: \"hdfcbank\"",
      trace:
`normalize_symbol:   hdfcbank -> HDFC Bank
fetch_news:         latest Google News headlines
classify_sentiment: positive
route:              positive -> invest_summary
                    negative -> alternatives_summary`,
      terms: "In code: **add_conditional_edges(\"classify_sentiment\", route_by_sentiment, {...})**. 07_2 is the same idea with plain edges only; 07_4 routes questions to specialists.",
      takeaway: "A function looks at the state and picks the next step.",
    },
    {
      kind: "explainer",
      title: "Chat Graphs",
      demo: M + "07_5_message_graph_bank_faq.py",
      split: [1, 1.1],
      what: "For a chat assistant, the state is simply the conversation: a list of messages. Each turn adds to the list.",
      flow: [
        { icon: "FaUser", label: "Question" },
        { icon: "FaMagnifyingGlass", label: "Find FAQ" },
        { icon: "FaComments", label: "Reply" },
      ],
      why: [
        "Follow-up questions work: the history is in the state.",
        "No separate fields for question, answer, context.",
        "Off-topic questions get a polite \"no\".",
      ],
      exampleTitle: "Example: a bank FAQ bot",
      trace:
`User: How do I report a lost debit card?
Bot:  Call 1-800-123-4567 or use the app.
User: And how long until I get a new one?
Bot:  (uses the history: "a new one" = card)
User: What's the weather like today?
Bot:  Sorry, I can only help with banking.`,
      terms: "In code: a state with **messages: Annotated[list, add_messages]** (or the ready-made **MessagesState**).",
      takeaway: "In a chat graph, the conversation is the state.",
    },
    {
      kind: "explainer",
      title: "Watching a Graph Run",
      demo: M + "07_6_streaming_stock_recommendation.py  ·  " + M + "langgraph.json",
      split: [1, 1.15],
      what: "Normally invoke() waits for the whole graph to finish. Streaming shows each step – or each word – as soon as it is ready.",
      flow: [
        { icon: "FaPlay", label: "Step done" },
        { icon: "FaTowerBroadcast", label: "Sent at once" },
        { icon: "FaDesktop", label: "User sees it" },
      ],
      why: [
        "Users see progress instead of a spinner.",
        "stream_mode=\"updates\": one message per finished step.",
        "stream_mode=\"messages\": the LLM's words as they come.",
      ],
      exampleTitle: "LangGraph Studio: see the graph",
      code:
`cd 14_advanced/07_langgraph
uv pip install "langgraph-cli[inmem]"
langgraph dev --tunnel      # opens Studio
# "domain not allowed"? Advanced settings ->
#   Allowed domains: *.trycloudflare.com
# pick stock_news, input: hdfcbank`,
      terms: "Studio draws the graph, runs it, and shows the state after every step.",
      takeaway: "Stream to show progress; open Studio to see inside.",
    },
    {
      kind: "explainer",
      title: "Testing a Node",
      demo: M + "07_7_testing_nodes_in_isolation.py   (2 tests, no API key)",
      split: [1, 1.2],
      what: "A node is just a function, so you can test it like one. Give it a fake LLM that always answers the same thing.",
      flow: [
        { icon: "FaRobot", label: "Fake LLM" },
        { icon: "FaCircleDot", label: "Call the node" },
        { icon: "FaCircleCheck", label: "Check result" },
      ],
      why: [
        "Runs in milliseconds, costs nothing.",
        "Same result every time – no LLM surprises.",
        "Checks your code, not how good the LLM is (that's Module 09).",
      ],
      exampleTitle: "Test 1 of 2",
      code:
`def classify(state, llm):          # the LLM is passed in
    label = llm.invoke(...).content.strip().lower()
    if label not in CATEGORIES:
        label = "general"
    return {"category": label}

def test_classify_falls_back_on_an_unexpected_label():
    fake_llm = FakeListChatModel(responses=["Billing"])
    result = classify({"message": "hi"}, fake_llm)
    assert result == {"category": "general"}`,
      codeSize: 9,
      terms: "Test 2 builds the whole graph with a fake LLM that answers \"technical\".",
      takeaway: "Pass the LLM in, so a test can pass a fake one.",
    },
    {
      kind: "summary",
      title: "Module 07 Summary",
      subtitle: "What you built",
      built: [
        { tag: "graph", title: "A first graph", text: "Read a message, find its sentiment" },
        { tag: "route", title: "A graph that chooses", text: "Good or bad news leads to different endings" },
        { tag: "chat", title: "A chat graph", text: "A bank FAQ bot that remembers the conversation" },
        { tag: "stream", title: "Streaming and Studio", text: "Watch the graph run, step by step" },
        { tag: "test", title: "Tests for a graph", text: "A fake LLM, no API key" },
      ],
      takeaways: [
        "Use LangGraph when you need decisions, loops or shared data",
        "Design the state first – it's the contract between nodes",
        "Nodes return only what they changed",
        "A conditional edge lets the graph pick its own path",
        "Stream for progress; use Studio to look inside",
      ],
      next: "Module 08: LangGraph – Cycles, HIL and Persistence",
    },
  ],
};
