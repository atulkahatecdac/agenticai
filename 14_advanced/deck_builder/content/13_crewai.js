const M = "13_crew_ai/";

module.exports = {
  section: "Module 13 – CrewAI",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 13",
      title: "Multi-Agent Orchestration with CrewAI",
      subtitle: "Teams of role-playing agents (crews) and the event-driven flows that control them",
      goals: [
        { icon: "FaPeopleGroup", title: "Build crews from agents and tasks", text: "roles, goals, tools, context and memory" },
        { icon: "FaDiagramProject", title: "Control execution with Flows", text: "@start, @listen, @router and shared state" },
        { icon: "FaUserTie", title: "Let a manager delegate", text: "hierarchical crews" },
        { icon: "FaBook", title: "Give agents knowledge and a fixed shape", text: "knowledge sources, structured output" },
      ],
      agenda: [
        "CrewAI concepts: agents, tasks, crews",
        "Context and memory",
        "Crew vs Flow, and conditional routing",
        "Hierarchical crews and manager agents",
        "Knowledge",
        "Structured output",
        "Human approval, guardrails, tracing – in brief",
        "CrewAI inside a LangGraph graph",
      ],
    },
    {
      kind: "explainer",
      title: "What Is CrewAI?",
      demo: M + "13_1_crewai_basics.py",
      split: [1, 1.1],
      what: "CrewAI builds a team of AI agents, each with its own job, that work together on a task – like a small office.",
      flow: [
        { icon: "FaUser", label: "Agents" },
        { icon: "FaListCheck", label: "Tasks" },
        { icon: "FaPeopleGroup", label: "Crew" },
      ],
      why: [
        "**Agent:** a role, a goal, a backstory, some tools.",
        "**Task:** what to do, what the result looks like, who does it.",
        "**Crew:** runs the tasks and combines the results.",
      ],
      exampleTitle: "13_1 – one agent, one task",
      code:
`explainer = Agent(
    role="Tech Explainer",
    goal="Explain technical ideas to complete beginners",
    backstory="You are a patient teacher who explains "
              "things simply, without jargon.",
    llm="gpt-4o-mini")

explain_task = Task(
    description="Explain {topic} to a beginner.",
    expected_output="A 3-4 sentence plain-English "
                    "explanation with one everyday example",
    agent=explainer)

crew = Crew(agents=[explainer], tasks=[explain_task])
crew.kickoff(inputs={"topic": "an AI agent"})`,
      takeaway: "Agents are the people, tasks are the jobs, the crew is the team.",
    },
    {
      kind: "explainer",
      title: "Passing Work On, and Remembering",
      demo: M + "13_2_context_and_memory.py",
      split: [1, 1.15],
      what: "Context hands one task's result to the next task in the same run. Memory keeps facts for the next run.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Analyst" },
        { icon: "FaPen", label: "Writer" },
        { icon: "FaDatabase", label: "Memory" },
      ],
      why: [
        "**context=[fetch_task]:** the writer gets the figures.",
        "**memory=True:** run 2 recalls run 1.",
        "We lower the recall bar from 0.6 to 0.3.",
      ],
      exampleTitle: "Run 2 never looks Apple up (3 of 3 runs)",
      trace:
`Run 1: Apple - price $228, P/E 31,
       profit margin 24%  (from the tool)
Run 2: Microsoft - profit margin 36% ...
       "Apple's profit margin is 24%,
        so Microsoft converts more
        revenue into profit."
       ^ from memory`,
      terms: "Sample figures, fixed in the script, so every run is the same.",
      takeaway: "Context: within a run. Memory: across runs.",
    },
    // ---------------------------------------------------------------- flows
    {
      kind: "explainer",
      title: "Crew vs Flow",
      demo: M + "13_3_crew_vs_flow.py",
      what: "A crew is the team that does the work. A flow runs the whole app: it decides what happens next, and when to call a crew.",
      flow: [
        { icon: "FaPlay", label: "Look up data" },
        { icon: "FaCodeBranch", label: "Good or missing?" },
        { icon: "FaPeopleGroup", label: "Crew, or explain" },
      ],
      why: [
        "**Crew:** agents working together.",
        "**Flow:** steps, branches and loops around crews.",
        "Branching apps need a flow; teamwork needs a crew.",
      ],
      exampleTitle: "Our two runs",
      trace:
`AAPL: [fetch_figures] Apple: price $228 ...
      good -> crew writes a 2-sentence take
XYZ:  [fetch_figures] nothing found
      missing -> "No data for 'XYZ',
                  so no analysis."`,
      takeaway: "The crew does the work; the flow decides the order.",
    },
    {
      kind: "explainer",
      title: "Flow Building Blocks",
      what: "Three decorators build any flow: where it starts, what runs after what, and which way to go.",
      split: [1, 1.15],
      flow: [
        { icon: "FaPlay", label: "@start" },
        { icon: "FaEarListen", label: "@listen" },
        { icon: "FaCodeBranch", label: "@router" },
      ],
      why: [
        "**@start:** where the flow begins.",
        "**@listen(x):** run when x finishes.",
        "**@router(x):** return a word that picks the path.",
      ],
      exampleTitle: "A blog flow",
      code:
`class BlogFlow(Flow):
    @start()
    def pick_topic(self):
        self.state["topic"] = "AI agents"

    @listen(pick_topic)
    def write_draft(self):
        return WriterCrew().crew().kickoff(
            inputs={"topic": self.state["topic"]})

    @router(write_draft)
    def check_quality(self, draft):
        return "publish" if len(str(draft)) > 500 else "rewrite"

    @listen("rewrite")
    def rewrite(self): ...    # WriterCrew again`,
      codeSize: 8.5,
      takeaway: "Problem: rewrite runs once and stops. How do we loop?",
    },
    {
      kind: "explainer",
      title: "Making a Flow Loop",
      what: "Let the quality check listen to both the first draft and every rewrite. Now a rewrite goes back through the check.",
      flow: [
        { icon: "FaPen", label: "Write" },
        { icon: "FaClipboardCheck", label: "Check" },
        { icon: "FaRotateRight", label: "Rewrite" },
      ],
      whyTitle: "Watch out",
      why: [
        "This can loop forever.",
        "Keep a retry counter in self.state.",
        "After N tries, publish or give up.",
      ],
      exampleTitle: "Use or_",
      code:
`from crewai.flow.flow import or_

@router(or_(write_draft, rewrite))
def check_quality(self, draft):
    return "publish" if len(str(draft)) > 500 else "rewrite"`,
      takeaway: "or_ makes the check listen to both – and that makes a loop.",
    },
    {
      kind: "explainer",
      title: "Building a Flow: Stock Research",
      demo: M + "13_3_crew_vs_flow.py",
      split: [1, 1.2],
      what: "Look up a stock's figures, check them, then analyse with a crew – or explain why not.",
      whyTitle: "Step by step",
      why: [
        "**State:** one Pydantic model shared by all steps.",
        "**@start:** look up the figures.",
        "**@router:** return \"good\" or \"missing\".",
        "**or_(…):** both paths end in finish.",
      ],
      exampleTitle: "13_3 (condensed)",
      code:
`class ResearchState(BaseModel):
    ticker: str = ""
    figures: str = ""
    report: str = ""

class StockResearchFlow(Flow[ResearchState]):
    @start()
    def fetch_figures(self): ...
    @router(fetch_figures)
    def check_data(self):
        return "good" if self.state.figures else "missing"
    @listen("good")
    def analyse_with_crew(self): ...   # Crew.kickoff()
    @listen("missing")
    def explain_missing(self): ...
    @listen(or_(analyse_with_crew, explain_missing))
    def finish(self): ...`,
      codeSize: 8.5,
      takeaway: "State + start + router + listen = a flow.",
    },

    // ---------------------------------------------------------------- control
    {
      kind: "explainer",
      title: "Assembly Line or Team with a Boss?",
      what: "Inside one crew, work can run in a fixed order (sequential), or a manager agent can hand it out and review it (hierarchical).",
      split: [1, 1.1],
      flow: [
        { icon: "FaArrowRight", label: "Sequential" },
        { icon: "FaUserTie", label: "Hierarchical" },
      ],
      whyTitle: "Which to pick?",
      why: [
        "**Sequential:** known steps – cheaper, faster, easier to debug.",
        "**Hierarchical:** open-ended work – more calls, less predictable.",
        "Mix them by running different crews in a flow.",
      ],
      exampleTitle: "One setting",
      code:
`crew = Crew(agents=[researcher, writer],
            tasks=[research_task, write_task],
            process=Process.sequential)      # the default

crew = Crew(agents=[researcher, writer, editor],
            tasks=[research_task, write_task],
            process=Process.hierarchical,
            manager_llm="gpt-4o")   # or manager_agent=...`,
      terms: "**Process** is inside a crew; **Flow** is around crews.",
      takeaway: "Known steps: assembly line. Open work: a boss.",
    },
    {
      kind: "explainer",
      title: "A Manager Agent in Action",
      demo: M + "13_4_hierarchical_crew.py",
      what: "Instead of a fixed order, a manager decides who does what, reads the answers, and makes the final call.",
      flow: [
        { icon: "FaUserTie", label: "Manager" },
        { icon: "FaUsers", label: "3 specialists" },
        { icon: "FaFileLines", label: "Recommendation" },
      ],
      why: [
        "The task has no agent – the manager assigns it.",
        "The manager weighs answers that disagree.",
        "Only worth it when the work needs judgement.",
      ],
      exampleTitle: "Our run: \"MSFT – buy, hold or sell?\"",
      trace:
`Manager -> Fundamentals: strong - growth 16%,
                         margin 36%
Manager -> News:         cloud beats forecasts;
                         EU review is a risk
Manager -> Valuation:    hold - P/E 35 is high
Manager: BUY - growth outweighs the
         valuation worry`,
      terms: "In code: **process=Process.hierarchical, manager_agent=manager**.",
      takeaway: "Use a manager only when the work needs judgement.",
    },
    {
      kind: "explainer",
      title: "Giving Agents Knowledge",
      demo: M + "13_5_knowledge.py",
      split: [1, 1.15],
      what: "Hand an agent documents to look things up in. CrewAI cuts them into chunks, stores them, and finds the right ones for each task.",
      flow: [
        { icon: "FaFileLines", label: "Glossary + PDF" },
        { icon: "FaDatabase", label: "Stored in chunks" },
        { icon: "FaComment", label: "Grounded answer" },
      ],
      why: [
        "**Knowledge:** what the agent should know up front.",
        "**Memory (13_2):** what it picked up while working.",
        "Our run quoted debt-to-equity and interest coverage from the PDF.",
      ],
      exampleTitle: "13_5 (condensed)",
      code:
`glossary = StringKnowledgeSource(content="""
Beta: how much a stock swings compared with the market...
""")
pdf_text = " ".join(page.extract_text()
                    for page in PdfReader(pdf_path).pages)
ratios_pdf = StringKnowledgeSource(content=pdf_text)

advisor = Agent(role="Portfolio Advisor", ...,
                knowledge_sources=[glossary, ratios_pdf])`,
      terms: "We read the PDF ourselves: CrewAI's PDF source only looks in a knowledge/ folder.",
      takeaway: "Knowledge: given up front. Memory: picked up along the way.",
    },
    {
      kind: "explainer",
      title: "Handing Work On in a Fixed Shape",
      demo: M + "13_6_structured_output.py",
      split: [1, 1.15],
      what: "The researcher must return a ResearchFinding – checked fields, not free text. Our code reads the fields; the writer gets exactly what it needs.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Researcher" },
        { icon: "FaTableList", label: "Checked fields" },
        { icon: "FaPen", label: "Writer" },
      ],
      why: [
        "No parsing free text between agents.",
        "Wrong types are caught at once.",
        "In code: **output_pydantic=ResearchFinding**.",
      ],
      exampleTitle: "Our run",
      trace:
`{ "company": "NVIDIA",
  "revenue_growth": 0.94,
  "risk_level": "medium",
  "evidence": ["Revenue growth of 94%",
               "Debt/equity ratio of 0.2",
               "New export limits ..."] }
Growth as a percent: 94%`,
      takeaway: "Agents hand off checked fields, not paragraphs.",
    },
    {
      kind: "explainer",
      title: "Also in CrewAI – in Brief",
      demo: "Concept",
      split: [1, 1.45],
      what: "Three things you already know from other modules have a CrewAI version too.",
      whyTitle: "Where they are taught",
      why: [
        "Human approval: Module 08.",
        "Guardrails: Module 16.",
        "Tracing: Module 09 (LangSmith).",
      ],
      exampleTitle: "The CrewAI way",
      right: [
        { type: "table", size: 10.5, widths: [1.3, 3.4], head: ["Need", "In CrewAI"], rows: [
          ["Human approval", "Task(..., human_input=True) – a person reviews before it moves on"],
          ["Guardrails", "Task(..., guardrail=check) – your function rejects a bad result"],
          ["Tracing", "Set LANGSMITH_TRACING=true – every agent step is recorded"],
        ] },
      ],
      takeaway: "Same ideas, one setting each.",
    },

    {
      kind: "explainer",
      title: "A Crew Inside a LangGraph Graph",
      demo: M + "13_7_crew_inside_langgraph.py",
      split: [1, 1.1],
      what: "LangGraph handles the control: route, check, retry. A two-agent crew does the teamwork inside one node.",
      flow: [
        { icon: "FaFilter", label: "triage" },
        { icon: "FaPeopleGroup", label: "run_crew" },
        { icon: "FaClipboardCheck", label: "quality_check" },
      ],
      why: [
        "**triage:** not a merchandising request? Politely say no.",
        "**run_crew:** Trend Analyst → Copywriter.",
        "**quality_check:** 3 bullets, short enough? Else retry once.",
      ],
      exampleTitle: "Our run",
      trace:
`"Summer sale in India - what to promote?"
  [quality_check] 3 bullets, 51 words
  crew runs: 1
  - Promote sustainable fashion ...
  - Focus on athleisure wear ...
  - Use bold colours and prints ...
"Write me a poem about the sea."
  crew runs: 0 -> polite no`,
      takeaway: "LangGraph for control, CrewAI for teamwork.",
    },
    {
      kind: "summary",
      title: "Module 13 Summary",
      subtitle: "What you built",
      built: [
        { tag: "13_1", title: "A first crew", text: "One agent, one task" },
        { tag: "13_2", title: "Context and memory", text: "Hand-offs inside a run, recall across runs" },
        { tag: "13_3", title: "A Flow", text: "@start, @router and @listen around a stock-analysis crew" },
        { tag: "13_4", title: "Hierarchical crew", text: "A manager agent delegating to specialists" },
        { tag: "13_5", title: "Knowledge and fixed shapes", text: "A glossary + PDF; checked hand-offs" },
        { tag: "13_7", title: "Crew + graph", text: "A crew as one node, with a quality check" },
      ],
      takeaways: [
        "A crew is about who works; a flow is about what happens next",
        "Clear roles, goals and expected outputs make agents dependable",
        "Use a manager agent only when the work really needs judgement",
        "Context passes work inside a run; memory carries it across runs",
        "Hand work on in a fixed shape, not as free text",
      ],
      next: "Module 14: Agentic RAG and GraphRAG",
    },
  ],
};
