const M = "12_deep_agents/";

module.exports = {
  section: "Module 12 – Deep Agents",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 12",
      title: "Deep Agents: Reflection, Planning and Memory",
      subtitle: "Agents that check their own work, plan and re-plan, remember, and get better from their mistakes",
      goals: [
        { icon: "FaMagnifyingGlassChart", title: "Add self-reflection", text: "generate, critique and revise until a quality bar is met" },
        { icon: "FaListOl", title: "Plan, execute and re-plan", text: "and choose between ReAct and plan-and-execute" },
        { icon: "FaMemory", title: "Give agents long-term memory", text: "episodic, semantic, procedural – and consolidation" },
        { icon: "FaBrain", title: "Know when to doubt", text: "confidence estimation and learning from failures" },
      ],
      agenda: [
        "What makes an agent \"deep\"",
        "Self-reflection and multi-turn reflection",
        "Plan-and-execute and replanning",
        "ReAct vs plan-and-execute",
        "Long-term memory types; episodic memory",
        "Memory consolidation",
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
      demo: "12_deep_agents/12_1_meal_plan_reflection.py",
      what: "Keep critiquing and rewriting until the score passes a bar – but never more than a set number of rounds.",
      flow: [
        { icon: "FaPen", label: "Write" },
        { icon: "FaGaugeHigh", label: "Score" },
        { icon: "FaCircleStop", label: "Good? Stop" },
      ],
      why: [
        "Score several things: accuracy, completeness, relevance, clarity, evidence.",
        "Average them into one number.",
        "Cap the rounds so a picky critic can't run forever.",
      ],
      exampleTitle: "A meal plan",
      trace:
`Round 1: write -> score 6 / 10
Round 2: rewrite -> score 7.5 / 10
Round 3: rewrite -> score 9 / 10
         passes the bar -> STOP`,
      takeaway: "A bar to reach, and a limit on tries.",
    },
    {
      kind: "explainer",
      title: "Plan First, Then Do",
      demo: "12_deep_agents/12_2_study_plan_plan_execute.py",
      what: "A planner writes a numbered list of steps once. An executor carries out each step with the right tools.",
      flow: [
        { icon: "FaListOl", label: "Planner" },
        { icon: "FaPersonRunning", label: "Executor" },
        { icon: "FaFlagCheckered", label: "Result" },
      ],
      why: [
        "Long tasks stay organised.",
        "You can read – and check – the plan.",
        "In the demo: a study plan, built then worked through.",
      ],
      exampleTitle: "\"Compare three competitors and recommend one\"",
      trace:
`1. Identify three competitors
2. Research A    3. Research B
4. Research C    5. Collect pricing
6. Compare features and pricing
7. Strengths and weaknesses
8. Make a recommendation`,
      terms: "This is **plan-and-execute**.",
      takeaway: "Decide what to do, then do it.",
    },
    {
      kind: "explainer",
      title: "Changing the Plan",
      demo: "12_deep_agents/12_3_pathology_report_replanning.py",
      what: "A plan is a guess. When something unexpected turns up while working, update the plan instead of ploughing on.",
      flow: [
        { icon: "FaListOl", label: "Plan" },
        { icon: "FaBolt", label: "Surprise" },
        { icon: "FaRoute", label: "New plan" },
      ],
      whyTitle: "Typical surprises",
      why: [
        "A tool fails, or a resource is unavailable.",
        "A fact contradicts an assumption.",
        "A step turns out to be already done.",
        "The approach is too slow or too costly.",
      ],
      exampleTitle: "In the demo",
      trace:
`Report:  Marker A borderline (12.4)
Plan:    re-check A, then follow-ups
Re-check: Marker A is normal (9.1)
Replan:  drop the follow-ups - not needed

(synthetic data - not medical software)`,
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
      demo: "12_deep_agents/12_4_episodic_memory_store.py",
      what: "Store past support tickets. For a new question, recall the two most similar cases and show the LLM how they were solved.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Recall similar" },
        { icon: "FaReply", label: "Answer" },
        { icon: "FaFloppyDisk", label: "Remember this one" },
      ],
      why: [
        "Answers follow how similar cases were solved.",
        "The store grows with every case handled.",
        "Starts with 324 past tickets.",
      ],
      exampleTitle: "One stored episode",
      trace:
`"Customer asked: Why was my payment
 declined? | Resolution: ..."

New question -> recall() finds 2 like it
             -> answer, grounded in them
             -> remember() stores this one`,
      terms: "This is **episodic memory**.",
      takeaway: "Look at how similar cases went.",
    },
    {
      kind: "explainer",
      title: "Tidying Up Memory",
      demo: "12_deep_agents/12_5_memory_consolidation.py",
      what: "Memories pile up and repeat each other. Every so often, group similar ones and replace each group with one short summary.",
      flow: [
        { icon: "FaLayerGroup", label: "Many episodes" },
        { icon: "FaObjectGroup", label: "Group them" },
        { icon: "FaCompress", label: "One summary each" },
      ],
      why: [
        "Smaller store: cheaper and faster to search.",
        "Less repetition in the prompt.",
        "Patterns are easier to reason about.",
      ],
      exampleTitle: "In the demo",
      trace:
`8 episodes
 -> 3 patterns:
    2FA problem
    card declined
    subscription cancellation
 -> 3 summaries replace the 8`,
      terms: "This is **memory consolidation**.",
      takeaway: "Merge many similar memories into one.",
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
      demo: "12_deep_agents/12_6_self_improving_agent.py",
      what: "After each answer, a judge checks it against the real policy. Only when the answer was wrong does the agent store a lesson – the correct fact.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Recall lessons" },
        { icon: "FaGavel", label: "Answer, then judge" },
        { icon: "FaFloppyDisk", label: "Wrong? Store fact" },
      ],
      why: [
        "Good answers leave no trace; mistakes leave a lesson.",
        "It stores the correct fact, not the bad answer.",
        "Next time, the lesson is recalled first.",
      ],
      exampleTitle: "The four steps",
      trace:
`recall_lessons      any past lessons on this?
respond             answer, using the lessons
evaluate            judge scores it vs policy
maybe_store_lesson  only if score < 7:
                    save the corrected fact`,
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
      demo: "12_deep_agents/12_7_deep_research_agent.py",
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
      demo: "12_deep_agents/12_7_deep_research_agent.py  →  deep_research_output/report.md",
      split: [1, 1.2],
      what: "\"What is driving genre rises on streaming platforms – and what should a content team do?\"",
      whyTitle: "What happens",
      why: [
        "**Plan:** 3 sub-questions + \"write the report\".",
        "**Delegate:** one sub-agent per question searches the web.",
        "**Offload:** findings go to notes/; the main agent gets a short pointer.",
        "**Write:** read every note, write report.md.",
      ],
      exampleTitle: "Console (shortened)",
      trace:
`PLAN: [ ] genres | [ ] drivers | [ ] actions
SUB-AGENT: Identify the key genres...
   sub-agent -> web_search
   FILE: wrote notes/1.md (1286 chars)
   main agent gets 216 chars
PLAN: [x] genres | [>] drivers | [ ] ...
main -> read_file(notes/1.md) ... 3.md
FILE: wrote report.md (5591 chars)`,
      takeaway: "The main agent's context stays small, however much it researches.",
    },
    {
      kind: "summary",
      title: "Module 12 Summary",
      subtitle: "What you built",
      built: [
        { tag: "reflect", title: "Reflection loops", text: "A meal plan critiqued and revised to a quality bar" },
        { tag: "plan", title: "Plan and replan", text: "A study plan; a plan that changes with a pathology report" },
        { tag: "memory", title: "Episodic memory", text: "Support tickets recalled, then consolidated" },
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
