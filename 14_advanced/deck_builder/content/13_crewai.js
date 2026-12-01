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
        { icon: "FaUserTie", title: "Delegate with managers and humans", text: "hierarchical crews, levels of autonomy" },
        { icon: "FaShieldHalved", title: "Make crews reliable and observable", text: "guardrails, error handling, LangSmith" },
      ],
      agenda: [
        "CrewAI concepts: agents, tasks, crews",
        "Context and memory",
        "Crew vs Flow, and conditional routing",
        "Hierarchical crews and manager agents",
        "Human-in-the-loop and controlled autonomy",
        "Knowledge and structured output",
        "Guardrails, error handling and reliability",
        "Observability with LangSmith",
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
    llm=local_llm)            # ollama/qwen3:8b

task = Task(
    description="Explain {topic} to a beginner.",
    expected_output="A 3-4 sentence plain-English "
                    "explanation with one everyday example",
    agent=explainer)

crew.kickoff(inputs={"topic": "an AI agent"})`,
      takeaway: "Agents are the people, tasks are the jobs, the crew is the team.",
    },
    {
      kind: "explainer",
      title: "Passing Work On, and Remembering",
      demo: M + "13_2_crewai_context_and_memory.py",
      split: [1, 1.1],
      what: "Context hands one task's result to the next task in the same run. Memory keeps facts from one run to the next.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Analyst" },
        { icon: "FaPen", label: "Writer" },
        { icon: "FaDatabase", label: "Memory" },
      ],
      why: [
        "**context=[fetch_task]:** the writer sees the analyst's snapshot.",
        "**memory=True:** run 2 (MSFT) recalls run 1 (AAPL).",
        "Our RecallEntityMemory lowers the match bar to 0.45 (default 0.6).",
      ],
      exampleTitle: "Both, in code",
      code:
`brief_task = Task(
    description="Using the snapshot, write ...",
    agent=writer,
    context=[fetch_task])          # inside one run

crew = Crew(..., memory=True,
            entity_memory=RecallEntityMemory())
crew.kickoff(inputs={"ticker": "AAPL", ...})
crew.kickoff(inputs={"ticker": "MSFT", ...})
# run 2 recalls: Apple margin 27.6%, growth 11.7%`,
      takeaway: "Context: within a run. Memory: across runs.",
    },
    // ---------------------------------------------------------------- flows
    {
      kind: "explainer",
      title: "Crew vs Flow",
      demo: M + "13_3_crew_vs_flow.py",
      what: "A crew is the team that does the work. A flow is the manager of the whole app: it decides what happens next, and when to call a crew.",
      flow: [
        { icon: "FaPlay", label: "Fetch data" },
        { icon: "FaCodeBranch", label: "Good enough?" },
        { icon: "FaPeopleGroup", label: "Crew, or explain" },
      ],
      why: [
        "**Crew:** agents working together.",
        "**Flow:** steps, branches and loops around crews.",
        "Branching apps need a flow; teamwork needs a crew.",
      ],
      exampleTitle: "The stock research flow",
      trace:
`START
 -> fetch a stock snapshot
 -> confidence >= 0.8 ?
      good:  crew writes the analysis
      retry: explain why we can't
 -> final report`,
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
      what: "Fetch a live snapshot, judge how complete it is, then analyse it with a crew – or explain why not.",
      whyTitle: "Step by step",
      why: [
        "**State:** one Pydantic model shared by all steps.",
        "**@start:** fetch; confidence = share of fields present.",
        "**@router:** ≥ 0.8 → \"good\", else \"retry\".",
        "**or_(…):** both paths end in finalize_report.",
      ],
      exampleTitle: "13_3 (condensed)",
      code:
`class ResearchState(BaseModel):
    ticker: str = "AAPL"
    snapshot: str = ""
    confidence: float = 0.0
    report: str = ""

class StockResearchFlow(Flow[ResearchState]):
    @start()
    def fetch_snapshot(self): ...      # yfinance
    @router(fetch_snapshot)
    def route_on_confidence(self): ... # good | retry
    @listen("retry")
    def handle_low_confidence(self): ...
    @listen("good")
    def analyze_with_crew(self): ...   # Crew.kickoff()
    @listen(or_(handle_low_confidence,
                analyze_with_crew))
    def finalize_report(self): ...`,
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
      what: "Instead of a fixed researcher → analyst → writer line, a manager decides who does what, checks the work, and asks for more if needed.",
      flow: [
        { icon: "FaUserTie", label: "Manager" },
        { icon: "FaUsers", label: "3 specialists" },
        { icon: "FaFileLines", label: "Final report" },
      ],
      why: [
        "The manager understands the whole goal.",
        "It sends work back when it isn't good enough.",
        "Only worth it when the work needs judgement.",
      ],
      exampleTitle: "The team",
      trace:
`Research Manager
  -> Fundamentals analyst
  -> News & Sentiment analyst
  -> Valuation analyst
  reviews each, asks for more if needed
  -> final output`,
      takeaway: "Use a manager only when the work needs judgement.",
    },
    {
      kind: "explainer",
      title: "How Much May the Crew Do Alone?",
      demo: M + "13_5_human_in_the_loop.py",
      split: [1, 1.2],
      what: "Decide how much freedom to give: a person approves every action, watches from a distance, or isn't involved at all.",
      flow: [
        { icon: "FaRobot", label: "Recommend" },
        { icon: "FaUserCheck", label: "Person reviews" },
        { icon: "FaPlay", label: "Execute / revise" },
      ],
      why: [
        "Risky actions (a trade): approve each one.",
        "Routine work: supervise, step in if needed.",
        "Harmless work: let it run.",
      ],
      exampleTitle: "Three levels",
      right: [
        { type: "table", size: 10.5, widths: [1.55, 1.35, 1.7], head: ["Level", "The person", "Example"], rows: [
          ["In the loop", "Approves each step", "A trade (this demo)"],
          ["On the loop", "Supervises", "A review dashboard"],
          ["Out of the loop", "Isn't involved", "13_2's summary"],
        ] },
      ],
      takeaway: "The riskier the action, the closer the human.",
    },
    {
      kind: "explainer",
      title: "Knowledge, Memory and Structured Output",
      demo: M + "13_6_memory_and_knowledge.py, " + M + "13_7_structured_outputs.py",
      split: [1, 1.1],
      what: "Knowledge is what agents are given up front. Memory is what they pick up along the way. Structured output makes hand-offs reliable.",
      why: [
        "**Knowledge:** \"what do I need to know?\" – documents.",
        "**Memory:** \"what did I learn earlier?\"",
        "**Flow state** is not memory – it lasts one run.",
        "**Structured output:** the next agent gets checked fields.",
      ],
      whyTitle: "Three ideas",
      exampleTitle: "13_7: a checked hand-off",
      code:
`class ResearchFinding(BaseModel):
    company: str
    revenue_growth: float   # 0.12 = 12%
    risk_level: str         # low | medium | high
    confidence: float       # 0-1
    evidence: list[str]`,
      takeaway: "Give knowledge, keep memory, hand off in a fixed shape.",
    },
    {
      kind: "explainer",
      title: "Guardrails for a Crew",
      demo: M + "13_8_guardrails_and_reliability.py",
      what: "Agents make things up, skip details or break the format. A guardrail checks each result and rejects a bad one before it moves on.",
      flow: [
        { icon: "FaFileLines", label: "Result" },
        { icon: "FaShieldHalved", label: "Guardrail" },
        { icon: "FaRotateRight", label: "Pass, or redo" },
      ],
      whyTitle: "Agents can",
      why: [
        "Make things up, or leave things out.",
        "Call the wrong tool, or loop.",
        "Return the wrong format.",
      ],
      exampleTitle: "What our guardrail checks",
      trace:
`1. says buy, hold or sell
2. gives reasoning, not one word
3. any price it quotes is near the
   real price

Fails? -> sent back with the reason`,
      terms: "Also common: required fields, evidence, read-only SQL, allowed ranges.",
      takeaway: "Check the answer before it moves on.",
    },
    {
      kind: "explainer",
      title: "Watching a Crew in LangSmith",
      demo: M + "13_9_crewai_observability.py",
      what: "Send every agent step, prompt, tool call and token count to LangSmith – the same tracing as Module 09.",
      flow: [
        { icon: "FaUserPlus", label: "Sign up" },
        { icon: "FaKey", label: "Add to .env" },
        { icon: "FaEye", label: "Open the trace" },
      ],
      why: [
        "Multi-agent bugs are hard to see without it.",
        "See which agent was slow, or costly.",
        "See exactly what each agent was told.",
      ],
      exampleTitle: ".env",
      code:
`LANGSMITH_TRACING="true"
LANGSMITH_ENDPOINT="https://api.smith.langchain.com"
LANGSMITH_API_KEY="your api key"
LANGSMITH_PROJECT="market-research-crew"`,
      takeaway: "Trace the crew – you can't fix what you can't see.",
    },
    {
      kind: "explainer",
      title: "A Crew Inside a LangGraph Graph",
      demo: M + "13_10_crewai_inside_langgraph.py   (local qwen3:8b, no API key)",
      split: [1, 1.1],
      what: "LangGraph handles the control: routing, retries, state. A CrewAI crew does the teamwork inside one node.",
      flow: [
        { icon: "FaFilter", label: "triage" },
        { icon: "FaPeopleGroup", label: "crew_node" },
        { icon: "FaClipboardCheck", label: "quality_gate" },
      ],
      why: [
        "**triage:** not a merchandising request? Politely decline.",
        "**crew_node:** Trend Analyst → Copywriter.",
        "**quality_gate:** 3 bullets, under ~90 words? Else retry once.",
      ],
      exampleTitle: "The whole integration",
      code:
`def crew_node(state: MerchState) -> MerchState:
    result = merch_crew.kickoff(inputs={
        "request": state["request"],
        "feedback": state.get("feedback", "")})
    return {"draft": result.raw,
            "attempts": state["attempts"] + 1}

g.add_node("crew_node", crew_node)
g.add_conditional_edges("quality_gate", after_gate,
                        ["crew_node", END])`,
      takeaway: "LangGraph for control, CrewAI for teamwork.",
    },
    {
      kind: "summary",
      title: "Module 13 Summary",
      subtitle: "What you built",
      built: [
        { tag: "13_1", title: "A first crew", text: "One agent, one task, on a local model" },
        { tag: "13_2", title: "Context and memory", text: "Hand-offs inside a run, recall across runs" },
        { tag: "13_3", title: "A Flow", text: "@start, @router and @listen around a stock-analysis crew" },
        { tag: "13_4", title: "Hierarchical crew", text: "A manager agent delegating to specialists" },
        { tag: "13_8", title: "Guardrails", text: "Checks that reject a bad answer before it moves on" },
        { tag: "13_10", title: "Crew + graph", text: "A crew as one node, with a quality-gate loop" },
      ],
      takeaways: [
        "A crew is about who works; a flow is about what happens next",
        "Clear roles, goals and expected outputs make agents dependable",
        "Use a manager agent only when the work really needs judgement",
        "Context passes work inside a run; memory carries it across runs",
        "Trace everything – multi-agent bugs are hard to see otherwise",
      ],
      next: "Module 14: Agentic RAG and GraphRAG",
    },
  ],
};
