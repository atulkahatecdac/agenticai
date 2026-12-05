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
        { icon: "FaRoute", title: "Let the graph choose", text: "a classifier and specialist nodes; fail and retry states" },
        { icon: "FaBug", title: "Watch, stream and test", text: "chat graphs, streaming, Studio, tests without an API key" },
      ],
      agenda: [
        "Why LangGraph",
        "State, nodes and edges",
        "Shared state with TypedDict",
        "Your first graph",
        "A routing graph: classifier + specialists",
        "An order state machine with fail and retry",
        "Chat graphs with MessagesState",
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
      exampleTitle: "Example: Asha's message to the shop",
      trace:
`state:  { message: "My mouse stopped clicking",
          topic: "", reply: "" }
node:   classify  -> topic: "warranty"
edge:   topic?  warranty -> warranty node
                refund   -> refund node
node:   warranty  -> reply: "It's within the
                             6-month warranty..."`,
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
      exampleTitle: "Example: an order (from 07_3)",
      code:
`class OrderState(TypedDict):
    order_id: int
    in_stock: bool
    payment_results: list
    attempts: int
    status: str

def ship(state):
    print("  packed and shipped")
    return {"status": "shipped"}    # only what changed`,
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
      title: "A Classifier and Specialist Nodes",
      demo: M + "07_2_routing_graph.py",
      split: [1, 1.25],
      what: "One node reads the message and names a topic. A conditional edge sends it to the specialist for that topic; each specialist knows only its own rule.",
      flow: [
        { icon: "FaTags", label: "Classify" },
        { icon: "FaRoute", label: "Route" },
        { icon: "FaUserTie", label: "Specialist" },
      ],
      why: [
        "Short prompts: each specialist has one job.",
        "One function makes all three specialists.",
        "Every path ends at END – no dead ends.",
      ],
      exampleTitle: "The routing (condensed)",
      code:
`class Topic(BaseModel):
    topic: Literal["refund", "warranty", "delivery", "other"]

def classify(state):
    answer = llm.with_structured_output(Topic).invoke(...)
    return {"topic": answer.topic}
graph.add_node("refund", make_specialist("refund"),
               metadata={"description": "Refund specialist"})
graph.add_conditional_edges("classify",
    lambda state: state["topic"],
    {"refund": "refund", "warranty": "warranty", ...})
graph.add_edge("refund", END)     # and the others`,
      codeSize: 8.5,
      terms: "**metadata** gives a node a description that Studio and the picture show.",
      takeaway: "Classify once, then hand over to a specialist.",
    },
    {
      kind: "explainer",
      title: "Our Run: Three Messages",
      demo: M + "07_2_routing_graph.py   (saves routing_graph.png)",
      split: [1, 1.4],
      what: "Three customer messages, three different paths through the same graph.",
      flow: [
        { icon: "FaShieldHalved", label: "warranty" },
        { icon: "FaMoneyBillWave", label: "refund" },
        { icon: "FaCircleQuestion", label: "other" },
      ],
      why: [
        "The LLM picks the topic; plain code picks the path.",
        "\"other\" needs no LLM at all – a fixed reply.",
        "The picture is drawn from the graph itself.",
      ],
      exampleTitle: "Messages and replies",
      trace:
`"The mouse I got on 20 Nov stopped clicking"
  classify -> warranty
  "...still within the 6-month warranty
   period... physical damage is not covered."

"Can I return the mouse I got on 20 Nov?"
  classify -> refund
  "...within the 7-day return window..."

"Do you sell gift cards?"
  classify -> other
  "Thanks for writing in. A colleague will
   reply within one working day."`,
      takeaway: "Same graph, different paths – the state decides.",
    },
    { kind: "image", title: "The Routing Graph", titleSize: 28, src: "routing_graph.png", box: { x: 1.95, y: 0.8, w: 6.1, h: 4.26 }, demo: M + "07_2_routing_graph.py", alt: "classify routes to delivery, other, refund or warranty, each ending at END" },
    {
      kind: "explainer",
      title: "An Order State Machine",
      demo: M + "07_3_order_state_machine.py   (no LLM)",
      split: [1, 1.2],
      what: "A graph doesn't need an LLM. Here each node is a state of the order, and the arrows decide what happens next – including a retry loop and a fail state.",
      flow: [
        { icon: "FaBoxesStacked", label: "Check stock" },
        { icon: "FaCreditCard", label: "Pay (retry)" },
        { icon: "FaTruck", label: "Ship / fail" },
      ],
      why: [
        "**Retry:** an edge back to take_payment.",
        "**MAX_ATTEMPTS = 3:** the loop always ends.",
        "**Terminal states:** ship and fail both go to END.",
      ],
      exampleTitle: "Our run: three orders, three endings",
      trace:
`Order 103: in stock
  payment try 1: declined
  waiting, then trying the payment again
  payment try 2: ok
  packed and shipped        -> shipped
Order 104: in stock
  payment try 1, 2, 3: declined
  order cancelled           -> failed
Order 105: out of stock
  order cancelled           -> failed`,
      terms: "In code: **graph.add_edge(\"retry\", \"take_payment\")** is the loop. Module 08 builds on cycles like this.",
      takeaway: "States are nodes; every path must reach an end.",
    },
    { kind: "image", title: "The Order State Machine", titleSize: 28, src: "order_state_machine.png", box: { x: 2.2, y: 0.8, w: 5.6, h: 4.42 }, demo: M + "07_3_order_state_machine.py", alt: "check_stock to take_payment or fail; take_payment to ship, retry or fail; retry back to take_payment" },
    {
      kind: "explainer",
      title: "Chat Graphs",
      demo: M + "07_4_chat_graph.py",
      split: [1, 1.1],
      what: "For a chat assistant, the state is simply the conversation: a list of messages. MessagesState is a ready-made state with one field, messages.",
      flow: [
        { icon: "FaUser", label: "Question" },
        { icon: "FaComments", label: "Answer from FAQ" },
        { icon: "FaListUl", label: "Added to list" },
      ],
      why: [
        "Follow-up questions work: the history is in the state.",
        "Nodes return new messages; they are appended.",
        "Off-topic questions get a polite \"no\".",
      ],
      exampleTitle: "Our run: the shop's product FAQ",
      trace:
`User: What is the warranty on a mouse?
Bot:  The warranty on a mouse is 6 months
      from delivery.
User: And how many days do I have to
      return it?
Bot:  You have 7 days from delivery to
      return the mouse.
User: What's the weather like in Pune today?
Bot:  I'm sorry, but I can only help with
      our products.
Messages in the state now: 6`,
      terms: "In code: **StateGraph(MessagesState)**; inside it is **messages: Annotated[list, add_messages]** – append, don't replace.",
      takeaway: "In a chat graph, the conversation is the state.",
    },
    {
      kind: "explainer",
      title: "Old LangGraph Names",
      demo: "Concept",
      split: [1, 1.6],
      what: "Blogs and older courses use names LangGraph has since replaced. Same ideas, newer API – this course uses the new names.",
      whyTitle: "Good to know",
      why: [
        "Old code still runs on old versions.",
        "Recognise the old names; write the new ones.",
        "Module 08 uses interrupt() for human approval.",
      ],
      exampleTitle: "Old name → what we use",
      right: [
        { type: "table", size: 10, widths: [2.2, 2.8], head: ["Old", "Today"], rows: [
          ["MessageGraph", "StateGraph(MessagesState) – 07_4"],
          ["interrupt_before=[...] at compile", "interrupt() inside a node – module 08"],
          ["interrupt_after=[...] at compile", "interrupt() at the end of the node"],
          ["set_entry_point(\"node\")", "add_edge(START, \"node\")"],
          ["set_finish_point(\"node\")", "add_edge(\"node\", END)"],
        ] },
      ],
      takeaway: "Recognise the old names; write the new ones.",
    },
    {
      kind: "explainer",
      title: "Watching a Graph Run",
      demo: M + "07_5_streaming.py",
      split: [1, 1.2],
      what: "Normally invoke() waits for the whole graph. Streaming shows each node – or each word – as soon as it is ready.",
      flow: [
        { icon: "FaTags", label: "classify done" },
        { icon: "FaTruck", label: "delivery done" },
        { icon: "FaDesktop", label: "Shown live" },
      ],
      why: [
        "**\"updates\":** one message per finished node.",
        "**\"messages\":** the LLM's words as they come.",
        "07_5 streams 07_2's routing graph.",
      ],
      exampleTitle: "Our run: \"My order 103 hasn't arrived yet\"",
      trace:
`--- 1. One update per node ---
[classify finished] {'topic': 'delivery'}
[delivery finished] {'reply': 'Standard
   delivery typically takes 3 to 5 working
   days... track its status on the My
   Orders page...'}
--- 2. The LLM's words, live ---
Standard delivery typically takes 3 to 5...`,
      terms: "In code: **for update in app.stream(start, stream_mode=\"updates\")**.",
      takeaway: "Stream to show progress, node by node.",
    },
    {
      kind: "explainer",
      title: "Debugging in LangGraph Studio",
      demo: M + "langgraph.json",
      split: [1, 1.15],
      what: "Studio draws your graph, runs it, and shows the state after every node. langgraph.json tells it where the graph is.",
      flow: [
        { icon: "FaFileCode", label: "langgraph.json" },
        { icon: "FaServer", label: "langgraph dev" },
        { icon: "FaDesktop", label: "Studio in browser" },
      ],
      why: [
        "Click a node to see its input and output state.",
        "Re-run from any step with changed input.",
        "Node descriptions (metadata) appear here too.",
      ],
      exampleTitle: "Open the routing graph",
      code:
`// langgraph.json
{ "dependencies": ["."],
  "graphs": { "shop_support":
              "./07_2_routing_graph.py:app" },
  "env": "../../.env" }

cd 14_advanced/07_langgraph
langgraph dev --tunnel      # opens Studio
# "domain not allowed"? Advanced settings ->
#   Allowed domains: *.trycloudflare.com
# pick shop_support, enter a message`,
      codeSize: 8.5,
      terms: "langgraph-cli[inmem] is in the course requirements.txt.",
      takeaway: "Open Studio to see inside your graph.",
    },
    {
      kind: "explainer",
      title: "Testing a Node",
      demo: M + "07_6_testing_a_node.py   (2 tests, no API key)",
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

graph.add_node("classify", lambda state: classify(state, llm))

def test_classify_falls_back_on_an_unexpected_label():
    fake_llm = FakeListChatModel(responses=["Billing"])
    result = classify({"message": "hi"}, fake_llm)
    assert result == {"category": "general"}`,
      codeSize: 9,
      terms: "Test 2 builds the whole graph with a fake LLM that answers \"technical\" for \"My new keyboard types the wrong letters\".",
      takeaway: "Pass the LLM in, so a test can pass a fake one.",
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Library Graphs",
      demo: "07_langgraph/07_7_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. Classifier + renew / fine / lost / other specialists.", "2. A book's life as a state machine: the 3rd renewal is refused.", "3. Stream the routing graph node by node.", "4. Test classify with a fake LLM."],
      exampleTitle: "To get started",
      trace:
`cd 14_advanced/library_case
python create_library_db.py      # once

Members:  Emma Clarke, Daniel Brooks,
          Aiko Tanaka, Leo Clarke (child)
Today:    5 Dec 2026
Emma:     Pride and Prejudice, due 24 Nov - overdue
Rules:    library_rules.txt
FAQ:      library_faq.csv (16 questions)`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Module 07 Summary",
      subtitle: "What you built",
      built: [
        { tag: "graph", title: "A first graph", text: "Read a message, find its sentiment" },
        { tag: "route", title: "A routing graph", text: "A classifier and three specialists for the shop" },
        { tag: "state", title: "An order state machine", text: "Retry and fail states, no LLM" },
        { tag: "chat", title: "A chat graph", text: "MessagesState over the product FAQ" },
        { tag: "stream", title: "Streaming and Studio", text: "Watch the graph run, node by node" },
        { tag: "test", title: "Tests for a graph", text: "A fake LLM, no API key" },
      ],
      takeaways: [
        "Use LangGraph when you need decisions, loops or shared data",
        "Design the state first – it's the contract between nodes",
        "Nodes return only what they changed",
        "A conditional edge lets the graph pick its own path",
        "Every path needs an end; every loop needs a limit",
      ],
      next: "Module 08: LangGraph – Cycles, HIL and Persistence",
    },
  ],
};
