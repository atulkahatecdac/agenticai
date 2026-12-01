const M = "12_deep_agents/";

module.exports = {
  section: "Module 12 – Deep Agents",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 12",
      title: "Deep Agents: Reflection, Planning and Memory",
      subtitle: "One support agent that checks its own work, plans and re-plans, remembers, and learns from mistakes",
      goals: [
        { icon: "FaMagnifyingGlassChart", title: "Add self-reflection", text: "generate, critique and revise until a quality bar is met" },
        { icon: "FaListOl", title: "Plan, execute and re-plan", text: "and choose between ReAct and plan-and-execute" },
        { icon: "FaMemory", title: "Give agents long-term memory", text: "past cases, and lessons from mistakes" },
        { icon: "FaBrain", title: "Know when to doubt", text: "confidence estimation and learning from failures" },
      ],
      agenda: [
        "What makes an agent \"deep\"",
        "Self-reflection and multi-turn reflection",
        "Plan-and-execute and replanning",
        "ReAct vs plan-and-execute",
        "Long-term memory types; episodic memory",
        "Confidence and uncertainty",
        "Self-improvement from failures",
        "One unified architecture",
        "Deep agents, 2025 style: todos, sub-agents, files",
      ],
    },
    {
      kind: "explainer",
      title: "What Makes an Agent \"Deep\"?",
      demo: "Concept",
      what: "A basic agent asks \"how do I solve this?\". A deep agent also asks \"is my way of solving this working?\" – and changes course if not.",
      flow: [
        { icon: "FaListOl", label: "Plan" },
        { icon: "FaPersonRunning", label: "Act" },
        { icon: "FaMagnifyingGlassChart", label: "Check itself" },
        { icon: "FaRoute", label: "Adjust" },
      ],
      why: [
        "Catches its own mistakes before you do.",
        "Handles long tasks without losing the thread.",
        "Learns from what went wrong.",
      ],
      exampleTitle: "Two agents",
      trace:
`Basic:  user -> LLM -> tool -> answer

Deep:   user -> think -> plan -> act
        -> look -> "is this working?"
        -> change the plan -> ... -> answer`,
      terms: "Thinking about your own thinking is called **meta-cognition**.",
      takeaway: "A deep agent checks how it's doing, not just what to do.",
    },
    {
      kind: "explainer",
      title: "Write, Critique, Rewrite",
      demo: "Concept",
      what: "The agent writes a draft, then critiques it against a checklist, then rewrites it using the critique.",
      flow: [
        { icon: "FaPen", label: "Write" },
        { icon: "FaClipboardCheck", label: "Critique" },
        { icon: "FaWandMagicSparkles", label: "Rewrite" },
      ],
      why: [
        "A checklist (rubric) makes the critique specific.",
        "The rewrite fixes named problems, not vague ones.",
        "Repeat while the critique still finds issues.",
      ],
      exampleTitle: "\"Explain RAG to a beginner in 200 words\"",
      trace:
`Accuracy       good
Completeness   missing: indexing, vector search
Clarity, level good
Length         within 200 words

To fix: 1. explain retrieval more clearly
        2. say why embeddings are used
        3. show how text reaches the LLM`,
      terms: "This is **self-reflection**.",
      takeaway: "Draft, critique against a checklist, rewrite.",
    },
    {
      kind: "explainer",
      title: "Reflect Until It's Good Enough",
      demo: M + "12_1_reflection.py",
      split: [1, 1.15],
      what: "A support agent drafts a reply to an upset customer. A stronger model scores it against a checklist; below 9, the agent rewrites it – at most 3 rounds.",
      flow: [
        { icon: "FaPen", label: "Draft" },
        { icon: "FaGaugeHigh", label: "Score 1–10" },
        { icon: "FaCircleStop", label: "9+? Stop" },
      ],
      whyTitle: "The checklist",
      why: [
        "Apologise once; state the policy correctly.",
        "A clear next step; address the Saturday deadline.",
        "Under 80 words; no [Name] placeholders.",
      ],
      exampleTitle: "Our run: a cracked blender jug",
      trace:
`Draft 1  -> 8/10: doesn't promise delivery
            before Saturday
Draft 2  -> 7/10: placeholders like [Name]
Draft 3  -> 7/10: Saturday still vague
Draft 4: "...we can ship a free replacement
          that will arrive before the
          weekend, or issue a full refund."`,
      terms: "The critic is gpt-4o; the writer is gpt-4o-mini.",
      takeaway: "A bar to reach, and a limit on tries.",
    },
    {
      kind: "explainer",
      title: "Plan First, Then Do",
      demo: M + "12_2_plan_execute_replan.py",
      what: "A planner writes the steps once. Then the agent does one step at a time with tools: look up the order, refund, email.",
      flow: [
        { icon: "FaListOl", label: "Planner (gpt-4o)" },
        { icon: "FaPersonRunning", label: "Doer (tools)" },
        { icon: "FaFlagCheckered", label: "Done" },
      ],
      why: [
        "Long tasks stay organised.",
        "You can read – and check – the plan.",
        "Each step only does its own job.",
      ],
      exampleTitle: "The first plan (our run)",
      trace:
`1. Verify order ORD-7781 and its delivery
2. Assess the damage claim
3. Process a refund if the claim is valid
4. Email Priya the outcome`,
      terms: "This is **plan-and-execute**.",
      takeaway: "Decide what to do, then do it.",
    },
    {
      kind: "explainer",
      title: "Changing the Plan",
      demo: M + "12_2_plan_execute_replan.py",
      split: [1, 1.15],
      what: "After every step the planner looks again. Here the first lookup shows the refund was already paid – so the refund steps are dropped.",
      flow: [
        { icon: "FaListOl", label: "Plan" },
        { icon: "FaBolt", label: "Surprise" },
        { icon: "FaRoute", label: "New plan" },
      ],
      why: [
        "No second refund – the facts changed the plan.",
        "The notes say which tools really ran, so the planner can't be fooled.",
        "An empty plan means finished.",
      ],
      exampleTitle: "Our run (2 of 2 the same)",
      trace:
`DOING: 1. Verify order ORD-7781
   tool: look_up_order
   -> "Refund of $89 ALREADY PAID on 3 Dec"
NEW PLAN: [4. Email Priya the outcome]
DOING: 4. Email Priya
   tool: send_email
NEW PLAN: []  -> FINISHED`,
      terms: "This is **replanning**.",
      takeaway: "When the facts change, change the plan.",
    },
    {
      kind: "explainer",
      title: "Step by Step, or Plan First?",
      demo: "Concept",
      split: [1, 1.3],
      what: "ReAct decides each step from the last result. Plan-and-execute writes the plan first, then works through it.",
      whyTitle: "Pick by asking",
      why: [
        "Short, simple task? → **ReAct**.",
        "Long workflow? → **Plan-and-execute**.",
        "Need to debug it later? → a plan is easier to read.",
      ],
      exampleTitle: "Side by side",
      right: [
        { type: "table", size: 10.5, widths: [1.45, 1.4, 1.65], head: ["", "ReAct", "Plan first"], rows: [
          ["Planning", "As it goes", "Up front"],
          ["Simple tasks", "**Excellent**", "Often overkill"],
          ["Long tasks", "Can get messy", "**Better**"],
          ["Debugging", "Harder", "Easier"],
          ["Overhead", "Low", "Higher"],
        ] },
      ],
      takeaway: "Short and open: ReAct. Long and structured: plan first.",
    },

    // ---------------------------------------------------------------- memory
    {
      kind: "explainer",
      title: "Three Kinds of Long-Term Memory",
      demo: "Concept",
      what: "Like people, agents remember things that happened, facts they know, and how to do things.",
      flow: [
        { icon: "FaClockRotateLeft", label: "Events" },
        { icon: "FaBook", label: "Facts" },
        { icon: "FaGears", label: "Skills" },
      ],
      why: [
        "All three live outside the model – in a database or vector store.",
        "They are pulled into the prompt when relevant.",
        "Pick the kind by what must be remembered.",
      ],
      exampleTitle: "Project X",
      trace:
`Events: "We discussed Project X last Tuesday."
Facts:  "Project X uses PostgreSQL."
Skills: "Deploy Project X like this: ..."`,
      terms: "These are **episodic**, **semantic** and **procedural** memory.",
      takeaway: "What happened, what I know, how I do it.",
    },
    {
      kind: "explainer",
      title: "Remembering Past Cases",
      demo: M + "12_3_episodic_memory.py",
      split: [1, 1.1],
      what: "Store past support tickets. For a new question, recall the two most similar ones, answer with their help, then store this case too.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Recall similar" },
        { icon: "FaReply", label: "Answer" },
        { icon: "FaFloppyDisk", label: "Remember it" },
      ],
      why: [
        "Answers follow how similar cases were solved.",
        "The store grows with every case: 324 → 325 → 326.",
        "Question 2 recalls question 1's case.",
      ],
      exampleTitle: "Our run",
      trace:
`Q1: card declined for my subscription
  recalled: "Why is my card being declined
   even though it has funds? | Some banks
   block recurring..."
Q2: still declined, same problem as before
  recalled: Q1's case  <- stored a moment ago`,
      terms: "This is **episodic memory**.",
      takeaway: "Look at how similar cases went.",
    },

    {
      kind: "explainer",
      title: "Knowing When to Doubt",
      demo: "Concept",
      what: "An LLM sounds just as sure when it's guessing. So ask the agent to rate its confidence – and act differently when it's low.",
      flow: [
        { icon: "FaComment", label: "Answer + confidence" },
        { icon: "FaCircleCheck", label: "High: answer" },
        { icon: "FaTriangleExclamation", label: "Low: check / ask" },
      ],
      whyTitle: "Low confidence when…",
      why: [
        "There isn't enough information.",
        "The evidence conflicts, or the search was weak.",
        "The question is ambiguous.",
      ],
      exampleTitle: "Example",
      trace:
`Q: "Is my 2019 claim still open?"
Agent: answer found in 1 weak match
Confidence: low
Action: "I'm not sure - let me pass this
         to a person who can check."`,
      takeaway: "Unsure? Verify, ask, or hand over.",
    },
    {
      kind: "explainer",
      title: "Learning from Mistakes",
      demo: M + "12_4_learning_from_mistakes.py",
      split: [1, 1.1],
      what: "A judge checks each answer against the real policy, which the agent never sees. Only a wrong answer leaves a lesson: the correct fact.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Recall lessons" },
        { icon: "FaGavel", label: "Answer, then judge" },
        { icon: "FaFloppyDisk", label: "Wrong? Store fact" },
      ],
      why: [
        "Good answers leave no trace; mistakes leave a lesson.",
        "It stores the correct fact, not the bad answer.",
        "The next similar question recalls it first.",
      ],
      exampleTitle: "Our run",
      trace:
`Q1: How long until my refund shows up?
    A: "5 to 7 business days"   score 6/10
    LESSON: refunds take 5-10 business days
Q2: Refund 3 days ago, not there yet?
    uses the lesson
    A: "normal - 5-10 business days"  7/10`,
      terms: "The lessons are **semantic** memory: facts, without who asked or when.",
      takeaway: "Store what you got wrong – as the right fact.",
    },
    {
      kind: "explainer",
      title: "Putting It All Together",
      demo: "Concept",
      what: "Memory feeds the plan, the plan guides the work, reflection checks it – and if it's not good enough, the agent plans again.",
      flow: [
        { icon: "FaMemory", label: "Memory" },
        { icon: "FaListOl", label: "Plan" },
        { icon: "FaPersonRunning", label: "Act" },
        { icon: "FaMagnifyingGlassChart", label: "Reflect" },
      ],
      whyTitle: "Each part asks",
      why: [
        "Memory: what do I know?",
        "Plan: what should I do?",
        "Act: how do I do it?",
        "Reflect: is it working? If not → plan again.",
      ],
      exampleTitle: "The loop",
      trace:
`recall past experience
 -> split the task into steps
 -> act with tools
 -> check progress
 -> good enough?  yes -> finish
                  no  -> replan`,
      takeaway: "Remember, plan, act, check – repeat until good.",
    },
    {
      kind: "explainer",
      title: "Deep Agents, 2025 Style",
      demo: M + "12_5_deep_research_agent.py",
      split: [1, 1.1],
      what: "Claude Code and Deep Research made a recipe popular: a plain tool loop plus four extras for long, open-ended tasks.",
      whyTitle: "The four extras",
      why: [
        "**A to-do list tool** the agent writes and updates.",
        "**Sub-agents**, each with a fresh, empty context.",
        "**Files** for long notes, outside the context window.",
        "**A detailed prompt** saying when to use each.",
      ],
      exampleTitle: "The to-do tool",
      code:
`class Todo(BaseModel):
    task: str
    status: Literal["pending", "in_progress", "completed"]

@tool
def write_todos(todos: list[Todo]) -> str:
    """Replace the whole to-do list. Call it first,
    and again after each step."""`,
      terms: "LangChain's **deepagents** package needs LangChain 1.x; we're on 0.3, so 12_7 builds the four parts by hand (~100 lines).",
      takeaway: "A loop + a to-do list + helpers + files.",
    },
    {
      kind: "explainer",
      title: "A Deep Research Agent at Work",
      demo: M + "12_5_deep_research_agent.py  →  deep_research_output/report.md",
      split: [1, 1.2],
      what: "\"What is driving genre rises on streaming platforms – and what should a content team do?\"",
      whyTitle: "What happens",
      why: [
        "**Plan:** sub-questions + \"write the report\".",
        "**Delegate:** one sub-agent per question searches the web.",
        "**Offload:** findings go to notes/; the main agent gets a short pointer.",
        "**Write:** read every note, write report.md.",
      ],
      exampleTitle: "Our run (shortened)",
      trace:
`PLAN: [ ] trends | [ ] factors | [ ] ...
SUB-AGENT: current trends in genres
   FILE: wrote notes/1.md (1453 chars)
   main agent gets 216 chars, not 1386
... 4 sub-agents in all ...
main -> ls(), read_file(notes/1-4.md)
FILE: wrote report.md (3601 chars)`,
      takeaway: "The main agent's context stays small, however much it researches.",
    },
    {
      kind: "summary",
      title: "Module 12 Summary",
      subtitle: "What you built",
      built: [
        { tag: "reflect", title: "Reflection", text: "A complaint reply critiqued and rewritten to a bar" },
        { tag: "plan", title: "Plan and replan", text: "A refund case whose plan changes after a lookup" },
        { tag: "memory", title: "Episodic memory", text: "Past support tickets recalled for a new one" },
        { tag: "learn", title: "Self-improving agent", text: "Lessons stored only when the agent was wrong" },
        { tag: "research", title: "A deep research agent", text: "Its own plan, sub-agents and a notes folder" },
      ],
      takeaways: [
        "Deep agents evaluate how they are doing, not just what to do",
        "Reflection needs a rubric and a stopping rule",
        "Plan up front for long tasks; replan when facts change",
        "Choose the memory type by what must be remembered",
        "Act on confidence – escalate when unsure",
      ],
      next: "Module 13: CrewAI",
    },
  ],
};
