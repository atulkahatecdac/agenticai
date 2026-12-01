const M = "08_langgraph_cycles_HIL_persistence/";

module.exports = {
  section: "Module 08 – LangGraph Cycles, HIL, Persistence",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 08",
      title: "LangGraph: Cycles, HIL and Persistence",
      subtitle: "Graphs that try again, wait for a person, survive a crash, and share out work",
      goals: [
        { icon: "FaArrowsRotate", title: "Try a step again", text: "an edge that points back to an earlier node" },
        { icon: "FaUserCheck", title: "Wait for a person", text: "pause the graph, then carry on with their answer" },
        { icon: "FaFloppyDisk", title: "Save progress", text: "pick up after a crash, even on another server" },
        { icon: "FaSitemap", title: "Share out the work", text: "copies in parallel, graphs inside graphs, a manager agent" },
      ],
      agenda: [
        "Trying a step again (cycles)",
        "Waiting for a person (human-in-the-loop)",
        "Saving progress and crash recovery",
        "Sharing progress with Redis",
        "State, checkpoint, context, memory",
        "Doing several things at once (Send)",
        "Graphs inside graphs (subgraphs)",
        "A manager agent (supervisor)",
      ],
    },

    // ---------------------------------------------------------------- cycles
    {
      kind: "explainer",
      title: "Trying a Step Again",
      demo: M + "08_1_order_processing_state_machine.py",
      what: "A graph doesn't have to run straight through. An edge can point back to an earlier node, so a step that failed gets another try.",
      flow: [
        { icon: "FaBoxesStacked", label: "Check stock" },
        { icon: "FaCreditCard", label: "Take payment" },
        { icon: "FaTruck", label: "Ship" },
      ],
      why: [
        "Payments and API calls sometimes fail once, then work.",
        "Search again until there are enough results.",
        "Improve an answer until it passes a check.",
      ],
      exampleTitle: "Example: order ORD-3",
      trace:
`Inventory:  USB-C Hub -> in stock
Payment attempt 1 -> declined
Payment attempt 2 -> approved
Shipping:   USB-C Hub
Final status: shipped`,
      terms: "ORD-4 is declined twice. After **MAX_ATTEMPTS** (2) tries the graph gives up and goes to failure.",
      takeaway: "A loop is an edge back to an earlier step – plus a way out.",
    },
    {
      kind: "explainer",
      title: "Building the Loop",
      demo: M + "08_1_order_processing_state_machine.py",
      split: [1, 1.1],
      what: "After payment, a small router function looks at the state and returns one word. A map turns that word into the next node.",
      flow: [
        { icon: "FaCreditCard", label: "payment" },
        { icon: "FaSignsPost", label: "router" },
        { icon: "FaRoute", label: "next node" },
      ],
      whyTitle: "The three words",
      why: [
        "success → go on to ship",
        "retry → back to payment (this is the loop)",
        "failure → stop, attempts are used up",
      ],
      exampleTitle: "The code",
      code:
`graph.add_conditional_edges(
    "payment",            # after this node
    payment_router,       # call this function
    {
        "success": "ship",
        "retry":   "payment",   # the loop
        "failure": "failure",
    },
)`,
      terms: "The router counts attempts, so the loop always ends.",
      takeaway: "Router returns a word, the map picks the next node.",
    },

    // ---------------------------------------------------------------- HITL
    {
      kind: "explainer",
      title: "Pausing for a Human",
      demo: M + "08_2_human_approval_gate.py",
      what: "Some decisions should not be left to an LLM alone. The graph stops, asks a person, then carries on with their answer.",
      flow: [
        { icon: "FaRobot", label: "LLM checks it" },
        { icon: "FaHand", label: "Pause and ask" },
        { icon: "FaUserCheck", label: "Person decides" },
      ],
      why: [
        "Big payments, loans and medical advice need a human yes.",
        "The graph waits without losing its place.",
        "The person can approve, reject or change the result.",
      ],
      exampleTitle: "Example: an expense claim",
      trace:
`Expense: Monitor arm for home office, $650
LLM:     Not sure - a person should decide
Graph:   Paused. Waiting for a manager...
Manager: approve
Graph:   Carries on -> approved`,
      terms: "In code: **interrupt()** pauses, **Command(resume=...)** carries on, and a **checkpointer** keeps the graph's place while it waits.",
      takeaway: "Pause, ask a person, then carry on.",
    },
    {
      kind: "explainer",
      title: "Pausing for a Human: the Code",
      demo: M + "08_2_human_approval_gate.py",
      split: [1, 1.25],
      what: "Three lines do the work: one pauses, one remembers where the graph stopped, one carries on.",
      whyTitle: "What each line does",
      why: [
        "1. Inside a node: stop and hand the details to the caller.",
        "2. When compiling: keep the paused graph in memory.",
        "3. Later: continue the same run with the person's answer.",
      ],
      exampleTitle: "The code",
      code:
`# 1. inside a node: pause
decision = interrupt({"expense": ..., "amount": ...})

# 2. a checkpointer remembers the pause
app = graph.compile(checkpointer=MemorySaver())

# 3. resume the same run with the answer
app.invoke(Command(resume={"status": "approved",
                           "notes": "OK"}), config)`,
      terms: "**config** holds the **thread_id** – the name of the run to continue.",
      takeaway: "interrupt() pauses, Command(resume=...) continues.",
    },

    // ---------------------------------------------------------------- persistence
    {
      kind: "explainer",
      title: "Saving Progress",
      demo: M + "08_3_sqlite_checkpointing_crash_recovery.py",
      what: "A checkpointer saves the graph after every step: the data so far, which steps are done, and what comes next.",
      flow: [
        { icon: "FaPlay", label: "A step runs" },
        { icon: "FaFloppyDisk", label: "Save" },
        { icon: "FaForward", label: "Next step" },
      ],
      why: [
        "Without it, all progress is lost when the program ends.",
        "With it, a later run continues from the last save.",
        "Each run has a name (thread_id), so runs don't mix.",
      ],
      exampleTitle: "What one save holds",
      trace:
`thread_id:  "transfer-1"
data:       amount = 250
done:       debit
next:       credit
waiting:    nothing (no pause)`,
      terms: "In code this save is called a **checkpoint**. MemorySaver keeps it in RAM, SqliteSaver in a file.",
      takeaway: "A checkpoint is a save point for the graph.",
    },
    {
      kind: "explainer",
      title: "Picking Up After a Crash",
      demo: M + "08_3_sqlite_checkpointing_crash_recovery.py  (run it twice)",
      what: "LangGraph can save its progress after every step. If the program dies, the next run starts from the last save, not from the beginning.",
      flow: [
        { icon: "FaMinus", label: "Take $250" },
        { icon: "FaFloppyDisk", label: "Save progress" },
        { icon: "FaBurst", label: "Crash!" },
      ],
      why: [
        "Long jobs don't start again from zero.",
        "Steps already done (like taking money) are not repeated.",
        "The progress lives in a file, so it survives a restart.",
      ],
      exampleTitle: "Example: a bank transfer",
      trace:
`Run 1:  take $250 from A   done, saved
        give $250 to B     CRASH
Run 2:  found saved progress for "transfer-1"
        take $250 from A   skipped (already done)
        give $250 to B     done`,
      terms: "In code: the save file is a **SqliteSaver** (a checkpointer), and **thread_id** says which run to continue.",
      takeaway: "Save after every step, resume from the last save.",
    },
    {
      kind: "explainer",
      title: "Crash Recovery: the Code",
      demo: M + "08_3_sqlite_checkpointing_crash_recovery.py  (run it twice)",
      split: [1, 1.15],
      what: "The script asks one question when it starts: is there an unfinished run with this name?",
      whyTitle: "Two answers",
      why: [
        "Yes → continue it. Passing None means \"no new input, just resume\".",
        "No → start a new transfer from the beginning.",
      ],
      exampleTitle: "The code",
      code:
`saved = app.get_state(config)    # anything saved?

if saved.next:                   # yes -> run 2
    app.invoke(None, config)     # None = resume
else:                            # no  -> run 1
    app.invoke({"amount": 250,
                "completed_steps": []}, config)`,
      terms: "**saved.next** lists the steps still to run. Empty means nothing is waiting.",
      takeaway: "Ask \"is something saved?\" – then resume or start.",
    },
    {
      kind: "explainer",
      title: "Sharing Progress Across Servers",
      demo: M + "08_4_redis_checkpointing_production.py  (needs Redis)",
      split: [1, 1.05],
      what: "A file is fine for one app on one machine. Many copies of an app on different servers need one shared place to save.",
      flow: [
        { icon: "FaServer", label: "Server A" },
        { icon: "FaDatabase", label: "Redis" },
        { icon: "FaServer", label: "Server B" },
      ],
      why: [
        "Server A crashes, Server B carries on.",
        "Every server finds the run by its thread_id.",
        "Only the saver changes – not the graph.",
      ],
      exampleTitle: "Three places to save",
      right: [
        { type: "table", size: 10.5, widths: [1.35, 1.35, 1.9], head: ["Saver", "Saves to", "Use for"], rows: [
          ["MemorySaver", "RAM", "Quick experiments"],
          ["SqliteSaver", "A local file", "One app, one machine"],
          ["**RedisSaver**", "**A shared server**", "**Many copies of an app**"],
        ] },
      ],
      terms: "In code: **RedisSaver.from_conn_string(url)** in place of SqliteSaver; **setup()** prepares Redis once.",
      takeaway: "Same graph, same thread_id – just a shared place to save.",
    },
    {
      kind: "explainer",
      title: "Four Words That Sound Alike",
      demo: "Concept",
      split: [1, 1.5],
      what: "State, checkpoint, context and memory all \"remember something\". Ask one question for each.",
      whyTitle: "The questions",
      why: [
        "**State:** what do I know right now?",
        "**Checkpoint:** where did I save my work?",
        "**Context:** what does the LLM need right now?",
        "**Memory:** what should I remember next time?",
      ],
      exampleTitle: "Example: an airline chatbot",
      right: [
        { type: "table", size: 10.5, widths: [1.2, 3.4], head: ["Word", "In the airline chatbot"], rows: [
          ["State", "Booking ID, refund amount, refund status"],
          ["Checkpoint", "Refund checked; payment step still to do"],
          ["Context", "The question, recent messages, policy text"],
          ["Memory", "Prefers Hindi, likes a window seat"],
        ] },
      ],
      terms: "Careful: **MemorySaver** is a checkpointer, not long-term memory.",
      takeaway: "Checkpoint = where I stopped. Memory = what I know about you.",
    },

    // ---------------------------------------------------------------- structure
    {
      kind: "explainer",
      title: "Doing Several Things at Once",
      demo: M + "08_5_parallel_trip_planner_send_api.py",
      what: "When the same job must be done for several items, LangGraph can run one copy per item at the same time, then gather the results.",
      flow: [
        { icon: "FaListUl", label: "3 cities" },
        { icon: "FaClone", label: "3 copies run together" },
        { icon: "FaLayerGroup", label: "One summary" },
      ],
      why: [
        "Faster: the three LLM calls run side by side.",
        "Add a city and you get one more copy.",
        "The summary waits until every copy has finished.",
      ],
      exampleTitle: "Example: a Japan trip",
      trace:
`Plan a trip: Tokyo, Kyoto, Osaka
  research Tokyo  |
  research Kyoto  |  all at the same time
  research Osaka  |
Summary: 3 reports -> one plan`,
      terms: "In code: **Send()** starts one copy per city, and a **reducer** (operator.add) collects the reports into one list.",
      takeaway: "Split the list, run copies together, then combine.",
    },
    {
      kind: "explainer",
      title: "Doing Several Things at Once: the Code",
      demo: M + "08_5_parallel_trip_planner_send_api.py",
      split: [1, 1.35],
      what: "Two small pieces: a list field that adds results together, and a function that returns one Send per city.",
      whyTitle: "Read it like this",
      why: [
        "reports: each copy adds its report to the list.",
        "dispatch_research: one Send per city.",
        "summarize runs once, after all copies finish.",
      ],
      exampleTitle: "The code",
      code:
`class TripState(TypedDict):
    cities: list[str]
    reports: Annotated[list[str], operator.add]
    summary: str

def dispatch_research(state):
    return [Send("research_city", {"city": c})
            for c in state["cities"]]

graph.add_conditional_edges(START, dispatch_research,
                            ["research_city"])
graph.add_edge("research_city", "summarize")`,
      takeaway: "Try it: add two more cities. The graph doesn't change.",
    },
    {
      kind: "explainer",
      title: "Graphs Inside Graphs",
      demo: M + "08_6_medical_subgraphs.py",
      split: [1, 1.15],
      what: "A finished graph can be used as one node of a bigger graph. Each small graph does one job; the big graph joins them up.",
      flow: [
        { icon: "FaUser", label: "Patient data" },
        { icon: "FaFlask", label: "History + lab graphs" },
        { icon: "FaFileMedical", label: "Combine" },
      ],
      why: [
        "Each small graph is easy to read and test.",
        "The same small graph can be reused elsewhere.",
        "Both run side by side; combine waits for both.",
      ],
      exampleTitle: "Example: a patient summary",
      trace:
`[history] loading patient data
[history] summarizing
[labs]    loading lab results
[labs]    abnormal: WBC, CRP, sugar
[labs]    summarizing
combine:  one patient summary`,
      terms: "In code: build and **compile()** the small graph, then **add_node(\"medical_history\", history_app)** – like any node.",
      takeaway: "Small graphs do one job each; the big graph joins them.",
    },
    {
      kind: "explainer",
      title: "Graphs Inside Graphs: the Code",
      demo: M + "08_6_medical_subgraphs.py",
      split: [1, 1.3],
      what: "Build a small graph, compile it, and add the compiled graph as a node. A list of nodes in add_edge makes combine wait for both.",
      whyTitle: "Four steps",
      why: [
        "1. Build the small graph.",
        "2. Compile it.",
        "3. Add it to the big graph like any node.",
        "4. Join: combine waits for both subgraphs.",
      ],
      exampleTitle: "The code",
      code:
`history = StateGraph(HistoryState)   # 1. build
history.add_node("load", load_history)
history.add_node("summarize", summarize_history)
...
history_app = history.compile()       # 2. compile

# 3. a compiled graph is added like any node
graph.add_node("medical_history", history_app)
graph.add_node("lab_analysis", labs_app)

# 4. combine waits for both
graph.add_edge(["medical_history", "lab_analysis"],
               "combine")`,
      takeaway: "A compiled graph is just another node.",
    },
    {
      kind: "explainer",
      title: "A Manager Agent",
      demo: M + "08_7_supervisor_multi_agent.py",
      split: [1, 1.1],
      what: "One LLM acts as a manager. It picks which specialist works next, reads what they report, and decides when the job is done.",
      flow: [
        { icon: "FaUserTie", label: "Manager" },
        { icon: "FaPlane", label: "Flights agent" },
        { icon: "FaHotel", label: "Hotels agent" },
      ],
      why: [
        "Each specialist has a small, clear job.",
        "The manager decides the order, not a fixed edge.",
        "The agents take turns – they don't run in parallel.",
      ],
      exampleTitle: "Example: a trip on a budget",
      trace:
`manager:  flights first -> flights_agent
flights:  daytime flights both ways, Rs 39,700
manager:  hotel missing, Rs 20,300 left
          -> hotels_agent
hotels:   a hotel within the budget
manager:  both done -> FINISH -> writer`,
      terms: "This pattern is called a **supervisor**. A turn limit (**MAX_TURNS**) stops it looping forever.",
      takeaway: "The manager doesn't do the work – it decides who works next.",
    },
    {
      kind: "explainer",
      title: "A Manager Agent: the Code",
      demo: M + "08_7_supervisor_multi_agent.py",
      split: [1, 1.5],
      what: "Each node returns where to go next, together with its update. So the graph needs almost no edges.",
      whyTitle: "Read it like this",
      why: [
        "The manager asks the LLM who is next.",
        "goto= names the next node.",
        "Specialists always report back to the manager.",
        "After MAX_TURNS, go to the writer anyway.",
      ],
      exampleTitle: "The code",
      code:
`def supervisor(state) -> Command[Literal[
        "flights_agent", "hotels_agent", "writer"]]:
    if state["turns"] >= MAX_TURNS:
        return Command(goto="writer")    # safety net
    decision = router.invoke(prompt)     # LLM picks
    if decision.next == "FINISH":
        return Command(goto="writer")
    return Command(goto=decision.next,
                   update={"turns": state["turns"] + 1})

def flights_agent(state) -> Command[Literal["supervisor"]]:
    report = "FLIGHTS: " + llm.invoke(prompt).content
    return Command(goto="supervisor",
                   update={"reports": [report]})`,
      codeSize: 9,
      takeaway: "Command = \"here is my update, and go there next\".",
    },
    {
      kind: "explainer",
      title: "Three Ways to Share Out Work",
      demo: "Concept",
      split: [1, 1.5],
      what: "Send, subgraphs and a supervisor all split a job across nodes. They answer different questions.",
      whyTitle: "Pick by asking",
      why: [
        "Same job for many items? → **Send**",
        "Separate jobs, each with its own steps? → **Subgraphs**",
        "Order decided as you go? → **Supervisor**",
      ],
      exampleTitle: "In this module",
      right: [
        { type: "table", size: 10.5, widths: [1.25, 3.3], head: ["Pattern", "What happened"], rows: [
          ["Send", "Three cities researched at the same time"],
          ["Subgraphs", "History and lab graphs, then combine"],
          ["Supervisor", "Flights first, then hotel, then FINISH"],
        ] },
      ],
      takeaway: "Copies, parts, or a manager – pick the one that fits the job.",
    },
    {
      kind: "summary",
      title: "Module 08 Summary",
      subtitle: "What you built",
      built: [
        { tag: "loop", title: "An order flow that retries", text: "Payment gets a second try, then gives up" },
        { tag: "HITL", title: "A human approval step", text: "The graph pauses for a manager's yes" },
        { tag: "save", title: "Crash recovery", text: "SQLite on one machine, Redis when shared" },
        { tag: "Send", title: "Parallel research", text: "Three cities at the same time" },
        { tag: "sub", title: "Graphs inside graphs", text: "History and lab graphs in one patient summary" },
        { tag: "team", title: "A manager agent", text: "Flights and hotel specialists take turns" },
      ],
      takeaways: [
        "A loop is an edge back to an earlier step – give it a way out",
        "interrupt() pauses, a checkpointer remembers, Command resumes",
        "thread_id names the saved run to continue",
        "Checkpoint = where I stopped; memory = what I know about you",
        "Send makes copies, subgraphs split jobs, a supervisor manages",
      ],
      next: "Module 09: LangSmith",
    },
  ],
};
