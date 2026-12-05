// Ported from the hand-edited deck (2026-12-04): the .pptx is the final word, layouts here are close, not exact.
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
      title: "Retrying a failed payment",
      demo: M + "08_1_order_processing_state_machine.py",
      what: "A graph can repeat a step when an operation fails. Instead of stopping immediately, it can try again, up to a specified number of attempts (See next slide).",
      flow: [
        { icon: "FaCreditCard", label: "Process Payment" },
        { icon: "FaSignsPost", label: "Check Result" },
        { icon: "FaTruck", label: "Ship Order" },
      ],
      why: [
        "Payment gateways may temporarily decline a transaction",
        "Retry an API call when it fails",
        "Repeat an operation till it is successful or the limit is reached",
      ],
      exampleTitle: "Example: order ORD-3",
      trace:
`Payment attempt 1 -> declined
Payment attempt 2 -> approved

Final status: shipped`,
      traceSize: 9.5,
      right: [
        { type: "text", text: "ORD-3 payment is first declined, then approved", size: 11, color: "slate", gapBefore: 0.08 },
        { type: "heading", text: "Example: order ORD-4", gapBefore: 0.1 },
        { type: "trace", size: 9.5, trace:
`Payment attempt 1 -> declined
Payment attempt 2 -> declined

Order cancelled – Final status: failed` },
        { type: "text", text: "ORD-4 all payment attempts failed", size: 11, color: "slate", gapBefore: 0.08 },
      ],
    },
    { kind: "image", src: "payment_retry_flowchart.png", box: { x: 0, y: 1.66, w: 10, h: 2.31 }, alt: "Payment retry flowchart: approved -> ship; declined and attempts < 2 -> retry; otherwise cancel" },

    // ---------------------------------------------------------------- HITL
    {
      kind: "explainer",
      title: "Pausing for a Human",
      demo: M + "08_2a_human_workflow.py and 08_2b_human_llm.py",
      what: "Some decisions should not be left to an LLM alone. The graph can pause, ask a human for approval, and continue based on the response.",
      flow: [
        { icon: "FaRobot", label: "LLM evaluates" },
        { icon: "FaHand", label: "Pause for review" },
        { icon: "FaUserCheck", label: "Human decides" },
      ],
      why: [
        "Expense and purchase approvals",
        "Loan and insurance decisions",
        "Sensitive operations requiring authorization",
        "Human review of uncertain decisions",
      ],
      exampleTitle: "Example: an expense claim",
      trace:
`Expense: Laptop accessory, Rs 8,000
LLM:     Needs review
Graph:   Paused.
Manager: yes
Graph:   approved`,
      traceSize: 9.5,
      right: [
        { type: "bullets", size: 10.5, gapPt: 2, items: [
          "**interrupt()** pauses",
          "**Command(resume=...)** resumes execution with human answer",
          "**MemorySaver** stores the checkpoint so that the graph can continue from where it paused",
        ] },
        { type: "code", size: 8, code:
`# Graph pauses
answer = interrupt("Approve this expense? (yes/no)")
# Human answers
answer = input("Approve expense? (yes/no): ")
# Return answer to LangGraph
result = app.invoke(Command(resume=answer), config)` },
      ],
    },

    // ---------------------------------------------------------------- persistence
    {
      kind: "explainer",
      title: "Saving Progress with Checkpoints",
      demo: M + "08_3_sqlite_checkpointing_crash_recovery.py",
      split: [1, 1.05],
      what: "A checkpointer saves the graph's state as it executes. If the program crashes, the graph can resume from its last saved checkpoint instead of starting again.",
      flow: [
        { icon: "FaPlay", label: "Debit" },
        { icon: "FaFloppyDisk", label: "Checkpoint" },
        { icon: "FaForward", label: "Credit" },
      ],
      why: [
        "Recover from application crashes",
        "Resume long-running workflows",
        "Avoid repeating completed steps",
        "Maintain separate execution histories",
      ],
      left: [
        { type: "text", text: "Suppose the program crashes during the credit step", size: 11, bold: true, color: "FF0000" },
      ],
      exampleTitle: "What one save holds",
      right: [
        { type: "cols", ratio: [1.6, 1], gap: 0.25, cols: [
          [
            { type: "trace", size: 8.5, trace:
`Thread: transfer-1
Amount: Rs. 250

Completed: debit
Next: credit

Status: checkpoint saved` },
            { type: "heading", text: "After a crash", gapBefore: 0.1 },
            { type: "trace", size: 8.5, trace:
`First run
Debit completed
Credit -> CRASH!

Second run
Resume from checkpoint
Credit completed` },
          ],
          [
            { type: "bullets", size: 12, items: [
              "A checkpoint stores the graph's state and execution position",
              "thread_id identifies the particular workflow",
            ] },
          ],
        ] },
      ],
    },
    {
      kind: "explainer",
      title: "Sharing Progress Across Servers",
      demo: M + "08_4_redis_checkpointing_production.py  (needs Redis)",
      split: [1, 1.05],
      what: "SQLite works well when an application runs on one machine. When multiple copies of an application run on different servers, they need shared checkpoint storage",
      flow: [
        { icon: "FaServer", label: "Server A Runs graph" },
        { icon: "FaDatabase", label: "Redis Shared checkpoints" },
        { icon: "FaServer", label: "Server B Resumes graph" },
      ],
      why: [
        "Multiple application instances can share checkpoints",
        "If Server A goes down, Server B can resume the workflow",
        "Each workflow is identified by its thread_id",
        "The graph logic remains unchanged; the checkpoint storage changes",
      ],
      exampleTitle: "Three checkpoint storage options",
      right: [
        { type: "table", size: 10.5, widths: [1.35, 1.35, 1.9], head: ["Saver", "Saves to", "Use for"], rows: [
          ["MemorySaver", "RAM", "Quick experiments"],
          ["SqliteSaver", "A local file", "Single machine applications"],
          ["RedisSaver", "A shared server", "Multiple application instances"],
        ] },
        { type: "image", src: "redis_shared_checkpoints.png", alt: "Pod A saves checkpoints to Redis, crashes; Pod B loads the checkpoint and the workflow resumes", gapBefore: 0.6 },
      ],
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
        "**Checkpoint:** what state did I save so I can resume later?",
        "**Context:** what does the LLM need right now?",
        "**Memory:** what should I remember next time?",
      ],
      exampleTitle: "Example: an airline chatbot",
      right: [
        { type: "image", src: "four_words_airline_chatbot.png", h: 2.6, alt: "Airline chatbot: state, checkpoint, context and memory for a refund conversation" },
      ],
      terms: "Careful: **MemorySaver** (now called **InMemorySaver**) is a built-in LangGraph check pointer for thread-scoped short-term memory, not long-term memory.",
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
      left: [
        { type: "bullets", size: 13, items: [
          "**send**: Creates multiple parallel tasks",
          "**operator.add**: Combines results from parallel tasks",
        ] },
      ],
      exampleTitle: "Example: a Japan trip",
      trace:
`Plan a trip: Tokyo, Kyoto, Osaka
  research Tokyo  |
  research Kyoto  |  all at the same time
  research Osaka  |
Summary: 3 reports -> one plan`,
      right: [
        { type: "text", text: "In code: **Send()** starts one copy per city, and a **reducer** (operator.add) collects the reports into one list.", size: 11, color: "slate" },
        { type: "image", src: "send_parallel_fan_out.png", alt: "Send fan-out: dispatch() sends one research task per city, operator.add aggregates, then summarize" },
      ],
    },
    {
      kind: "explainer",
      title: "Graphs Inside Graphs",
      demo: M + "08_6_medical_subgraphs.py",
      split: [1, 1.15],
      what: "A finished graph can be used as one node of a bigger graph. Each small graph does one job; the big graph joins them up (See next slide)",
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
`[history] load: age 65, diabetes
[history] summarize (LLM)
[labs]    load: glucose, cholesterol
[labs]    summarize (LLM)
combine:  history + labs (LLM)
output:   one brief patient summary`,
      right: [
        { type: "image", src: "parallel_subgraphs.png", alt: "Parallel subgraphs: medical history and lab analysis run side by side, then combine" },
      ],
    },
    { kind: "image", src: "subgraphs_code_walkthrough.png", box: { x: 0.78, y: 0, w: 8.44, h: 5.62 }, alt: "Subgraphs in code: build the history and lab subgraphs, add them to the main graph, run it" },
    {
      kind: "explainer",
      title: "A Manager Agent",
      demo: M + "08_7_supervisor_multi_agent.py",
      split: [1, 1.1],
      what: "A manager node picks which specialist works next, reads what they report, and decides when the job is done.",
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
`supervisor: no flights report -> flights
flights:    SQ 423 + SQ 422, Rs 42,200
supervisor: no hotel report -> hotels
hotels:     a hotel within the budget
supervisor: both done -> writer
writer:     final plan + total cost`,
      terms: "This pattern is called a **supervisor**. Here simple rules choose the next agent (an **LLM** could too).",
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
        "The manager checks which reports exist.",
        "goto= names the next node.",
        "Specialists always report back to the manager.",
        "When both reports are in, go to the writer.",
      ],
      exampleTitle: "The code",
      code:
`def supervisor(state) -> Command[Literal[
        "flights", "hotels", "writer"]]:
    reports = state["reports"]
    if not any("FLIGHTS" in r for r in reports):
        return Command(goto="flights")
    if not any("HOTEL" in r for r in reports):
        return Command(goto="hotels")
    return Command(goto="writer")    # both done

def flights(state) -> Command[Literal["supervisor"]]:
    response = llm.invoke(prompt)
    return Command(goto="supervisor",
        update={"reports": ["FLIGHTS: " + response.content]})`,
      codeSize: 9,
      takeaway: "Command = \"here is my update, and go there next\".",
    },
    {
      title: "Three Ways to Coordinate",
      subtitle: "Different problems require different ways of distributing work",
      demo: "Concept",
      blocks: [
        { type: "table", size: 10.5, widths: [1.1, 2.9, 2.9, 2.9], head: ["Pattern", "When to use", "Example", "Implementation"], rows: [
          ["Send", "Same task needs to be performed on multiple inputs", "Research 5 cities simultaneously", "Same node, different inputs, tasks can run in parallel"],
          ["Subgraphs", "Different tasks have their own independent workflows", "Medical history analysis + Lab analysis", "Each subgraph has its own nodes, edges, and execution flow"],
          ["Supervisor", "An agent must decide which task to delegate next", "Travel agent: flights -> itinerary", "A central agent decides which worker to invoke and what to do next"],
        ] },
        { type: "callout", style: "note", size: 12.5, text:
`Send and subgraphs can both support parallel execution
•  Send distributes multiple instances of a task
•  Subgraphs encapsulate separate workflows
•  Supervisor provides centralized, dynamic decision-making` },
      ],
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Fine Waivers with Approval",
      demo: "08_langgraph_cycles_HIL_persistence/08_8_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. Waivers above $10 pause for the chief librarian (interrupt).", "2. SQLite checkpointer: stop the program, resume the waiver.", "3. Send: check three branches for Sapiens in parallel.", "4. A loop that shortens long replies, at most twice."],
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
