// Ported from the hand-edited deck (2026-12-04): the .pptx is the final word, layouts here are close, not exact.
// DEMO lines are written as on the deck (the command to run, from inside 13_crew_ai/).
const intro = (text) => ({ type: "text", size: 13, text });
const note = (items, size = 11.5) => ({ type: "callout", style: "note", size, text: items.map((t) => "•  " + t).join("\n") });
const code = (c, size = 8.5, caption) => ({ type: "code", size, code: c, caption });
const table = (head, rows, widths, size = 11) => ({ type: "table", size, widths, head, rows, headColor: "orange", firstBold: false });
const chain = (items, extra = {}) => ({ type: "chain", size: 10.5, items, ...extra });

module.exports = {
  section: "Module 13 – CrewAI",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 13",
      title: "Multi-Agent Orchestration with CrewAI",
      subtitle: "A small team of shop agents that look things up, decide and reply",
      goals: [
        { icon: "FaCubes", title: "Build a crew of agents", text: "roles, tasks, passing work on" },
        { icon: "FaDatabase", title: "Control the app with a flow", text: "call a crew only when needed" },
        { icon: "FaDiagramProject", title: "Let a manager hand out work", text: "a crew with a boss" },
        { icon: "FaServer", title: "Give agents knowledge", text: "policy files and fixed shapes" },
      ],
      agenda: [
        "What is CrewAI?",
        "Your first crew",
        "Passing work on",
        "Crew or flow?",
        "A crew with a manager",
        "Giving agents knowledge",
        "Handing work on in a fixed shape",
        "A crew inside LangGraph",
      ],
    },
    {
      title: "What Is CrewAI?",
      demo: "Concept",
      blocks: [
        intro("CrewAI builds a small team of AI agents, each with its own job - like people in an office"),
        table(["Word", "What it means", "In our shop"], [
          ["Agent", "A role, a goal, a backstory, and maybe tools", "Order Clerk, Reply Writer"],
          ["Task", "A job: what to do, what the result looks like, who does it", "Find Asha's orders"],
          ["Crew", "The team: runs the tasks", "Clerk, then Writer"],
          ["Flow", "Plain code around crews: decides what happens next", "Sort the message, then call a crew"],
        ], [1.2, 3.0, 2.9]),
        note([
          "Every demo uses the same shop as modules 10-12: Asha Rao and the mouse that stopped working",
          "The shop data comes from module 10: shop.db and the policy file",
        ]),
      ],
    },
    {
      title: "Your First Crew",
      demo: "python 13_1_crewai_basics.py",
      blocks: [
        intro("One agent, one task, one crew. {message} and {facts} are filled in when the crew starts"),
        code(
`writer = Agent(role="Support Writer",
               goal="Write short, friendly replies to shop customers",
               backstory="You work for a small electronics shop. You use only the facts you are given.",
               llm="gpt-4o-mini")

reply_task = Task(description="Customer message: {message}\\nFacts: {facts}\\nWrite a reply to the customer.",
                  expected_output="A reply of at most 4 sentences, signed 'The Shop Team'",
                  agent=writer)

crew = Crew(agents=[writer], tasks=[reply_task])
crew.kickoff(inputs={"message": "... My mouse has stopped working ...", "facts": "Mouse delivered ..."})`, 8),
        code(
`Hi Asha, I'm sorry to hear your mouse has stopped working. Since it was delivered on
November 20, 2026, it is still under the 6-month warranty. Could you please reply with
a photo of the mouse? ...                                                The Shop Team`, 8.5, "Our run"),
      ],
    },
    {
      title: "Passing Work On",
      demo: "python 13_2_context.py",
      blocks: [
        intro("The Order Clerk looks up Asha's orders in shop.db with a tool\ncontext=[lookup_task] hands the clerk's result to the Reply Writer"),
        chain(["🗄️ shop.db", "🔎 Order Clerk", "✍️ Reply Writer", "✉️ Reply"]),
        code(
`lookup_task = Task(description="Find the orders of {customer}.", ..., agent=clerk)
reply_task  = Task(description="{customer} asks: {message}", ..., agent=writer,
                   context=[lookup_task])           # the writer gets the clerk's result`),
        code(
`Clerk found   {"id": 101, "product": "Laptop", "amount": 65000.0, "date": "2025-08-14"}
              {"id": 102, "product": "Mouse", "amount": 799.0, "date": "2026-11-20"}
Writer        Your mouse was delivered on November 20, 2026, and it cost Rs. 799.  The Shop Team`, 8.5, "Our run: \"When was my mouse delivered, and how much did it cost?\""),
        note(["The tasks run in the order of the list: first the clerk, then the writer"]),
      ],
    },
    {
      title: "Crew or Flow?",
      demo: "Concept",
      blocks: [
        intro("A crew is the team that does the work\nA flow runs the whole app: it decides what happens next, and when to call a crew"),
        table(["", "Crew", "Flow"], [
          ["What it is", "A team of agents doing tasks", "Plain Python code around crews"],
          ["Who decides the order", "The task list (or a manager)", "Your code"],
          ["Uses an LLM", "In every agent", "Only where you call one"],
        ], [1.6, 2.7, 2.7]),
        note([
          "**@start()**  where the flow begins",
          "**@router(x)**  after x, return a word that picks the path",
          "**@listen(x)**  run after x, or when the router returns the word x",
        ]),
      ],
    },
    {
      title: "A Flow: Call the Crew Only When Needed",
      demo: "python 13_3_crew_vs_flow.py",
      blocks: [
        intro("The flow sorts each message. Support questions go to a crew; anything else gets a polite no"),
        chain(["▶️ sort_message", "🔀 choose_path", "👥 answer_with_crew", "🏁 finish"]),
        chain(["▶️ sort_message", "🔀 choose_path", "🙅 say_no", "🏁 finish"], { gapBefore: 0.08 }),
        code(
`"How long is the warranty on a keyboard?"
   [sort_message] support
   [finish] The warranty on a keyboard is 1 year from the date of delivery. ... The Shop Team

"Write me a poem about the sea."
   [sort_message] other
   [finish] Sorry, we can only help with questions about your orders and our products.`, 8.5, "Our run"),
        note(["The second message never reaches the crew: no agent runs, no time or money spent"]),
      ],
    },
    {
      title: "Fixed Order or a Manager?",
      demo: "Concept",
      blocks: [
        intro("Inside one crew, the tasks run in a fixed order - or a manager agent hands out the work"),
        table(["", "Fixed order (sequential)", "Manager (hierarchical)"], [
          ["Who decides", "The task list", "A manager agent"],
          ["Good for", "Steps you know in advance", "Work where you cannot list the steps"],
          ["Cost", "Fewer model calls", "More model calls, less predictable"],
          ["Demo", "13_2", "13_4"],
        ], [1.6, 2.7, 2.7]),
        note(["One setting:  Crew(..., process=Process.hierarchical, manager_agent=manager)"]),
      ],
    },
    {
      title: "A Crew With a Manager",
      demo: "python 13_4_hierarchical_crew.py",
      blocks: [
        intro("One task with no agent: the Support Manager (gpt-4o) decides who to ask, checks the answers, and decides"),
        chain(["🧑‍💼 Support Manager", "🔎 Order Clerk", "🗄️ shop.db"]),
        chain(["🧑‍💼 Support Manager", "📜 Policy Expert", "📄 policy file"], { gapBefore: 0.08 }),
        chain(["🧑‍💼 Support Manager", "✍️ Reply Writer"], { gapBefore: 0.08 }),
        code(
`Manager -> Policy Expert   "What is the warranty status and refund policy for a mouse ..."
Manager -> Order Clerk     "What was the purchase date for Asha Rao's mouse?"
Manager -> Reply Writer    "Draft a response to Asha Rao offering a replacement ..."
Decision  replacement under the 6-month warranty; no refund - the return period is over`, 8.5, "Our run: Asha wants her money back for the mouse"),
        note(["We never said who to ask or in which order: the manager worked it out"]),
      ],
    },
    {
      title: "Giving Agents Knowledge",
      demo: "python 13_5_knowledge.py",
      blocks: [
        intro("The shop's policy file becomes the agent's knowledge\nCrewAI cuts it into chunks, stores them, and finds the right ones for each question"),
        code(
`faq = (SHOP / "data" / "product_faq.txt").read_text(encoding="utf-8")

helper = Agent(role="Policy Helper", goal="Answer questions about the shop's warranty and return rules",
               backstory="You answer only from the shop's policy.",
               knowledge_sources=[StringKnowledgeSource(content=faq)], llm="gpt-4o-mini")`),
        code(
`Q: How long is the warranty on a mouse?
A: The warranty on a mouse is 6 months from delivery, and the return period is 7 days ...
Q: I returned my keyboard yesterday. When do I get my money back?
A: Refunds are processed within 5 to 7 working days after the returned product is inspected.`, 8.5, "Our run"),
        note(["In 12_4 the agent had no policy and said \"one year\". With knowledge it gets it right"]),
      ],
    },
    {
      title: "Handing Work On in a Fixed Shape",
      demo: "python 13_6_structured_output.py",
      blocks: [
        intro("The Case Checker must fill in a CaseDecision - checked fields, not free text\nOur code reads the fields and picks the next step; the writer gets only what it needs"),
        code(
`class CaseDecision(BaseModel):
    customer: str
    product: str
    can_return: bool        # still inside the return period?
    under_warranty: bool    # still inside the warranty?
    action: str             # "refund", "replacement" or "none"

check_task = Task(..., agent=checker, output_pydantic=CaseDecision)
decision = check_task.output.pydantic
if decision.action == "none": ...      # a plain if - no text to pick apart`),
        code(
`{"customer": "Asha Rao", "product": "Mouse", "can_return": false, "under_warranty": true,
 "action": "replacement"}
Writer: Although the return period is over, we can offer you a replacement. ... The Shop Team`, 8.5, "Our run"),
      ],
    },
    {
      title: "A Crew Inside a LangGraph Graph",
      demo: "python 13_7_crew_inside_langgraph.py",
      blocks: [
        intro("The crew writes the reply. LangGraph checks it against the shop's house rules in plain code\n(under 80 words, signed 'The Shop Team') and sends it back to the crew once if a rule is broken"),
        chain(["👥 run_crew", "✅ check", "🏁 finish"]),
        { type: "text", size: 11, italic: true, text: "a rule broken? back to the crew (once)" },
        code(
`[check] crew run 1: 102 words, signed 'The Shop Team': False      <- breaks both rules
[check] crew run 2: 45 words, signed 'The Shop Team': True
Hi Asha, I'm sorry to hear your mouse has stopped working! Since it's still under warranty,
please send us a photo of the mouse. ...                                  The Shop Team`, 8.5, "Our run"),
        note(["LangGraph for control (check, retry, limits); CrewAI for the teamwork inside one node"]),
      ],
    },
    {
      title: "Also in CrewAI",
      demo: "Concept",
      blocks: [
        intro("Ideas you know from other modules have a CrewAI setting too"),
        table(["Idea", "CrewAI setting", "Taught in"], [
          ["Memory between runs", "Crew(..., memory=True)", "Module 12 (12_3)"],
          ["A person approves the result", "Task(..., human_input=True)", "Module 08"],
          ["Check a task's output", "Task(..., guardrail=check)", "Module 16"],
          ["See every step", "Crew(..., verbose=True)", "Module 09 (tracing)"],
        ], [2.2, 2.9, 2.5]),
        note(["Same ideas, one setting each - no new concepts"]),
      ],
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: A Library Crew",
      demo: "13_crew_ai/13_8_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. Catalogue Clerk (tool) -> Reply Writer (context).", "2. The rules as a knowledge source.", "3. Return a Pydantic RenewalDecision.", "4. A Flow that skips the crew for opening hours."],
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
      title: "Module 13 Summary",
      subtitle: "What you built",
      built: [
        { tag: "13_1, 13_2", title: "Crew basics", text: "Agents, tasks, and context to pass work on" },
        { tag: "13_3", title: "A flow", text: "Calls the crew only for support questions" },
        { tag: "13_4", title: "A manager", text: "Decides who to ask and makes the call" },
        { tag: "13_5, 13_6", title: "Knowledge and fixed shapes", text: "The policy file, and checked fields" },
        { tag: "13_7", title: "Crew inside LangGraph", text: "A plain-code check sends it back once" },
      ],
      takeaways: [
        "Agent = a role; task = a job; crew = the team",
        "Context passes one task's result to the next",
        "A flow is plain code: it decides when to call a crew",
        "A manager is flexible, but costs more calls",
        "LangGraph for control, CrewAI for teamwork",
      ],
      next: "Module 14: Agentic RAG and GraphRAG",
    },
  ],
};
