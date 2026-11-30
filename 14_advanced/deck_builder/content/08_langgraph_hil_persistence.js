const M = "08_langgraph_cycles_HIL_persistence/";

module.exports = {
  section: "Module 08 – LangGraph Cycles, HIL, Persistence",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 08",
      title: "LangGraph: Cycles, HIL and Persistence",
      subtitle: "Graphs that repeat a step, pause for a human, survive a crash, and split work up",
      goals: [
        { icon: "FaArrowsRotate", title: "Repeat a step", text: "a conditional edge back to an earlier node" },
        { icon: "FaUserCheck", title: "Pause for a human", text: "interrupt() and Command(resume=...)" },
        { icon: "FaFloppyDisk", title: "Save and resume", text: "SQLite and Redis checkpointers, thread IDs" },
        { icon: "FaSitemap", title: "Split the work", text: "Send API, subgraphs, a supervisor" },
      ],
      agenda: [
        "Cycles",
        "Human-in-the-loop",
        "Checkpointers and crash recovery",
        "Shared checkpoints with Redis",
        "State, context, checkpoint, memory",
        "Parallel work with the Send API",
        "Subgraphs",
        "The supervisor pattern",
      ],
    },

    // ---------------------------------------------------------------- cycles
    {
      title: "Cycles in LangGraph: Order Processing",
      subtitle: "A graph can go back to an earlier node – here, to retry a payment",
      demo: M + "08_1_order_processing_state_machine.py",
      split: [1.15, 1],
      left: [
        { type: "table", size: 10.5, widths: [1.2, 1.9, 1.7], head: ["Node", "Condition", "Next node"], rows: [
          ["inventory", "Available", "payment"],
          ["inventory", "Not available", "failure"],
          ["payment", "Approved", "ship"],
          ["payment", "**Declined, attempts left**", "**payment ↺ (retry)**"],
          ["payment", "Attempts used up", "failure"],
          ["ship / failure", "–", "notify (LLM) → END"],
        ] },
      ],
      right: [
        { type: "text", text: "**Loops are useful when we need to:**", size: 12 },
        { type: "bullets", size: 11.5, items: [
          "Retry failed API calls",
          "Search until enough results are found",
          "Refine an answer until it passes a check",
        ] },
      ],
    },
    {
      title: "Creating the Loop",
      subtitle: "The router reads the state and returns a label; the map turns each label into a node",
      demo: M + "08_1_order_processing_state_machine.py",
      split: [1, 1.1],
      left: [
        { type: "code", caption: "Routing after payment", code:
`graph.add_conditional_edges(
    "payment",            # source node
    payment_router,       # routing function
    {
        "success": "ship",
        "retry":   "payment",   # the loop
        "failure": "failure",
    },
)` },
      ],
      right: [
        { type: "icons", d: 0.38, size: 11, items: [
          { icon: "FaCircleCheck", title: "success", text: "Go on to ship", color: "teal" },
          { icon: "FaRotateRight", title: "retry", text: "Back to payment – this is the cycle", color: "coral" },
          { icon: "FaCircleXmark", title: "failure", text: "Stop after MAX_ATTEMPTS tries", color: "slate" },
        ] },
        { type: "callout", eyebrow: "Always", text: "Give every loop an exit – here, an attempt counter." },
      ],
    },

    // ---------------------------------------------------------------- HITL
    {
      title: "Human-in-the-Loop",
      subtitle: "Pause the graph and let a person approve, reject or change a decision",
      demo: M + "08_2_human_approval_gate.py",
      blocks: [
        { type: "flow", items: [
          { icon: "FaReceipt", label: "LLM evaluates", caption: "approved / rejected / needs_review" },
          { icon: "FaHand", label: "interrupt()", caption: "Pause – wait for a human", color: "coral" },
          { icon: "FaUserCheck", label: "Human decides", caption: "Approve / reject / modify" },
          { icon: "FaPlay", label: "Command(resume=…)", caption: "The graph continues", color: "teal" },
        ] },
        { type: "cols", ratio: [1, 1.2], cols: [
          [
            { type: "bullets", size: 11, items: [
              "`interrupt()` pauses the graph and hands the details to the caller",
              "A **checkpointer** saves the graph while it waits",
              "`Command(resume=...)` continues with the human's answer",
            ] },
            { type: "text", size: 10.5, color: "slate", text: "Useful for loan approvals, large payments, medical advice, legal documents." },
          ],
          [
            { type: "code", caption: "The three lines that matter", code:
`# 1. inside a node: pause
decision = interrupt({"expense": ..., "amount": ...})

# 2. a checkpointer remembers the pause
app = graph.compile(checkpointer=MemorySaver())

# 3. resume the same thread with the answer
app.invoke(Command(resume={"status": "approved",
                           "notes": "OK"}), config)` },
          ],
        ] },
      ],
    },

    // ---------------------------------------------------------------- persistence
    {
      title: "Checkpointers",
      subtitle: "Save the graph's progress so work can continue later",
      demo: M + "08_3_sqlite_checkpointing_crash_recovery.py",
      blocks: [
        { type: "tiles", cols: 4, items: [
          { icon: "FaDatabase", title: "Graph state", text: "Values and results so far" },
          { icon: "FaLocationCrosshairs", title: "Position", text: "Which nodes are done, which run next" },
          { icon: "FaHashtag", title: "Thread ID", text: "Which run this belongs to" },
          { icon: "FaPause", title: "Pending data", text: "Interrupts waiting for a human" },
        ] },
        { type: "compare", size: 11, cols: [
          { title: "Without persistence", color: "slate", items: ["Graph → RAM → program ends → **lost**"] },
          { title: "With persistence", color: "teal", items: ["Graph → SQLite → program ends → **kept**"] },
        ] },
      ],
    },
    {
      title: "Crash Recovery with a SQLite Checkpointer",
      subtitle: "A bank transfer crashes half-way; the next run continues where it stopped",
      demo: M + "08_3_sqlite_checkpointing_crash_recovery.py  (run it twice)",
      blocks: [
        { type: "flow", items: [
          { icon: "FaPlay", label: "START", caption: "thread_id = \"transfer-1\"" },
          { icon: "FaMinus", label: "debit", caption: "250 debited" },
          { icon: "FaFloppyDisk", label: "Checkpoint", caption: "Saved to SQLite", color: "teal" },
          { icon: "FaBurst", label: "credit", caption: "Crash – program stops", color: "coral" },
        ] },
        { type: "cols", ratio: [1, 1.2], cols: [
          [
            { type: "bullets", size: 11, items: [
              "**Run 1:** debit succeeds, credit crashes. The debit is already saved.",
              "**Run 2:** a new process, same thread ID. LangGraph skips the debit and runs only credit.",
            ] },
          ],
          [
            { type: "code", caption: "How the script decides", code:
`saved = app.get_state(config)    # anything saved?

if saved.next:                   # yes -> run 2
    app.invoke(None, config)     # None = resume
else:                            # no  -> run 1
    app.invoke({"amount": 250,
                "completed_steps": []}, config)` },
          ],
        ] },
      ],
    },
    {
      title: "Shared Checkpoints with Redis",
      subtitle: "All three checkpointers save the same thing – they differ in where it is stored",
      demo: M + "08_4_redis_checkpointing_production.py  (needs Redis)",
      split: [1.1, 1],
      left: [
        { type: "table", size: 10.5, widths: [1.4, 1.5, 1.9], head: ["Checkpointer", "Stored in", "Use for"], rows: [
          ["MemorySaver", "RAM", "Experiments, quick demos"],
          ["SqliteSaver", "A local file", "One app on one machine"],
          ["**RedisSaver**", "**A shared server**", "**Many app instances**"],
        ] },
        { type: "callout", eyebrow: "Key idea", text: "Every instance connects to the same Redis and uses the same thread ID to resume a run." },
      ],
      right: [
        { type: "code", caption: "Only the saver changes (compare 08_3)", code:
`from langgraph.checkpoint.redis import RedisSaver

with RedisSaver.from_conn_string(REDIS_URL) as cp:
    cp.setup()                  # prepare Redis
    app = graph.compile(checkpointer=cp)
    app.invoke(None, config)    # same as SQLite` },
        { type: "text", size: 10, color: "slate", text: "Extra: Redis can also delete old checkpoints after a while (TTL)." },
      ],
    },
    {
      title: "State, Context, Checkpoint, Memory",
      subtitle: "Four words that are easy to mix up – ask one question for each",
      demo: "Concept",
      blocks: [
        { type: "table", size: 11, widths: [1.4, 3.0, 4.6], head: ["Term", "Ask yourself", "Airline chatbot example"], rows: [
          ["**State**", "What do I know right now?", "Booking ID, refund amount, refund status"],
          ["**Checkpoint**", "Where did I save my work?", "Refund verified; payment step still pending"],
          ["**Context**", "What does the LLM need right now?", "The question, recent messages, relevant documents"],
          ["**Memory**", "What should I remember for next time?", "Preferred language, usual seat"],
        ] },
        { type: "callout", eyebrow: "Remember", text: "A checkpoint remembers where the app stopped; memory remembers what is useful about the user." },
        { type: "text", size: 10.5, color: "slate", text: "Careful: despite its name, MemorySaver is a checkpointer. It saves graph state; it is not long-term memory." },
      ],
    },

    // ---------------------------------------------------------------- structure
    {
      title: "Parallel Work with the Send API",
      subtitle: "Run the same node several times at once, each copy with different input",
      demo: M + "08_5_parallel_trip_planner_send_api.py",
      split: [1, 1.2],
      left: [
        { type: "tree", boxW: 1.25, size: 10, boxH: 0.4, rows: [
          ["Cities: Tokyo, Kyoto, Osaka"],
          ["research_city Tokyo", "research_city Kyoto", "research_city Osaka"],
          [{ label: "summarize", fill: "teal" }],
        ] },
        { type: "bullets", size: 10.5, items: [
          "`Send()` creates one task per city",
          "A **reducer** collects the results",
          "summarize waits for all of them",
        ] },
      ],
      right: [
        { type: "code", caption: "Fan-out, reducer, fan-in", code:
`class TripState(TypedDict):
    cities: list[str]
    reports: Annotated[list[str], operator.add]  # reducer
    summary: str

def dispatch_research(state):
    return [Send("research_city", {"city": c})
            for c in state["cities"]]

graph.add_conditional_edges(START, dispatch_research,
                            ["research_city"])
graph.add_edge("research_city", "summarize")` },
        { type: "text", size: 10, color: "slate", text: "Try it: add two more cities. The graph doesn't change." },
      ],
    },
    {
      title: "Subgraphs",
      subtitle: "A graph used as a node inside a bigger graph",
      demo: M + "08_6_medical_subgraphs.py",
      split: [1, 1.2],
      left: [
        { type: "tree", boxW: 1.9, size: 10, boxH: 0.42, rows: [
          ["Patient information"],
          [{ label: "medical_history (subgraph)", fill: "navy" }, { label: "lab_analysis (subgraph)", fill: "navy" }],
          [{ label: "combine → summary", fill: "teal" }],
        ] },
        { type: "text", size: 10.5, color: "slate", text: "Inside: medical_history runs load → summarize; lab_analysis runs load → flag → summarize." },
        { type: "bullets", size: 10.5, items: ["One job per subgraph", "Reusable in other graphs", "Easier to test"] },
      ],
      right: [
        { type: "code", caption: "Build, compile, plug in", code:
`history = StateGraph(HistoryState)  # 1. build
history.add_node("load", load_history)
history.add_node("summarize", summarize_history)
...
history_app = history.compile()      # 2. compile it

# 3. a compiled graph is added like any node
graph.add_node("medical_history", history_app)
graph.add_node("lab_analysis", labs_app)

# 4. combine waits for both
graph.add_edge(["medical_history", "lab_analysis"],
               "combine")` },
      ],
    },
    {
      title: "The Supervisor Pattern",
      subtitle: "A supervisor decides which specialist works next, reads the result, and decides when to stop",
      demo: M + "08_7_supervisor_multi_agent.py",
      split: [1, 1.05],
      left: [
        { type: "tree", boxW: 1.9, size: 10.5, boxH: 0.42, rows: [
          [{ label: "supervisor (LLM)", fill: "navy" }],
          [{ label: "flights_agent", fill: "teal" }, { label: "hotels_agent", fill: "teal" }],
          [{ label: "report back to supervisor", fill: "slate" }],
        ] },
        { type: "text", size: 10.5, color: "slate", text: "The agents take turns – they do not run in parallel. FINISH sends everything to a writer node." },
      ],
      right: [
        { type: "table", size: 10, widths: [1.25, 2.55], head: ["Turn", "What happened (demo run)"], rows: [
          ["supervisor", "Flights first → flights_agent"],
          ["flights_agent", "Daytime flights both ways, ₹39,700"],
          ["supervisor", "Hotel missing, ₹20,300 left → hotels_agent"],
          ["hotels_agent", "A hotel within the remaining budget"],
          ["supervisor", "Both reports in → FINISH → writer"],
        ] },
      ],
    },
    {
      title: "Hand-offs with Command",
      subtitle: "A node returns its update AND where to go next – no conditional edges needed",
      demo: M + "08_7_supervisor_multi_agent.py",
      split: [1.4, 1],
      left: [
        { type: "code", caption: "Supervisor and a specialist", code:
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
    response = llm.invoke(prompt)
    report = "FLIGHTS: " + response.content
    return Command(goto="supervisor",
                   update={"reports": [report]})` },
      ],
      right: [
        { type: "icons", d: 0.36, size: 10.5, items: [
          { icon: "FaRoute", title: "goto = the edge", text: "Only START → supervisor and writer → END are normal edges" },
          { icon: "FaListCheck", title: "Share reports", text: "Agents see each other's reports, nothing more" },
          { icon: "FaShieldHalved", title: "A turn limit", text: "An LLM can loop – stop after MAX_TURNS" },
        ] },
      ],
    },
    {
      title: "Send, Subgraphs, Supervisor: Don't Mix Them Up",
      subtitle: "Three ways to split work across nodes",
      demo: "Concept",
      blocks: [
        { type: "table", size: 11.5, widths: [1.6, 3.6, 3.8], head: ["Pattern", "What happens", "Example in this module"], rows: [
          ["**Send API**", "The same node runs many times, in parallel", "Research three cities at once"],
          ["**Subgraphs**", "Smaller graphs do separate jobs inside a bigger one", "History and lab workflows, then combine"],
          ["**Supervisor**", "An LLM picks which specialist works next", "Flights first, then hotel, then FINISH"],
        ] },
        { type: "callout", eyebrow: "Remember", text: "A supervisor does not do the tasks itself. It decides who works next, checks the result, and coordinates the whole job." },
      ],
    },
    {
      kind: "summary",
      title: "Module 08 Summary",
      subtitle: "What you built",
      built: [
        { tag: "loop", title: "A retrying order flow", text: "Payment retries with an exit" },
        { tag: "HITL", title: "Human approval gate", text: "interrupt() and resume for expenses" },
        { tag: "ckpt", title: "Crash recovery", text: "SQLite locally, Redis when shared" },
        { tag: "Send", title: "Parallel research", text: "Three cities at once" },
        { tag: "sub", title: "Subgraphs", text: "History and lab workflows in one graph" },
        { tag: "team", title: "A supervised team", text: "Flights and hotel agents, an LLM supervisor" },
      ],
      takeaways: [
        "A loop is a conditional edge pointing back – give it an exit",
        "interrupt() pauses; a checkpointer remembers; Command resumes",
        "thread_id picks which saved run to continue",
        "Checkpoint = where you stopped; memory = what to remember",
        "Send fans out; subgraphs split jobs; a supervisor coordinates",
      ],
      next: "Module 09: LangSmith",
    },
  ],
};
