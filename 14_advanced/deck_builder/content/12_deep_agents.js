// Ported from the hand-edited deck (2026-12-04): the .pptx is the final word, layouts here are close, not exact.
// DEMO lines are written as on the deck (the command to run, from inside 12_deep_agents/).
const intro = (text) => ({ type: "text", size: 13, text });
const note = (items, size = 11.5) => ({ type: "callout", style: "note", size, text: items.map((t) => "•  " + t).join("\n") });
const code = (c, size = 8.5, caption) => ({ type: "code", size, code: c, caption });
const table = (head, rows, widths, size = 11) => ({ type: "table", size, widths, head, rows, headColor: "orange", firstBold: false });

module.exports = {
  section: "Module 12 – Deep Agents",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 12",
      title: "Deep Agents: Reflection, Planning and Memory",
      subtitle: "One shop support agent that checks its own work, plans and re-plans, and remembers",
      goals: [
        { icon: "FaCubes", title: "Make an agent check its own work", text: "write, critique, rewrite" },
        { icon: "FaDatabase", title: "Plan, act and re-plan", text: "when a result changes the plan" },
        { icon: "FaDiagramProject", title: "Give an agent memory", text: "past cases and lessons from mistakes" },
        { icon: "FaServer", title: "Build a deep agent", text: "to-do list, files and sub-agents" },
      ],
      agenda: [
        "What makes an agent deep",
        "Reflection: write, critique, rewrite",
        "Plan, do, re-plan",
        "Step by step, or plan first?",
        "Remembering past cases",
        "Learning from mistakes",
        "A deep research agent",
        "Putting it all together",
      ],
    },
    {
      title: "What Makes an Agent Deep?",
      demo: "Concept",
      blocks: [
        intro("A basic agent asks: how do I solve this?\nA deep agent also asks: is my way working? - and changes course if not"),
        table(["Ability", "What it means", "Demo"], [
          ["Reflection", "Checks its own answer and improves it", "12_1"],
          ["Planning", "Writes a plan, and changes it when the facts change", "12_2"],
          ["Memory", "Remembers past cases and its own mistakes", "12_3, 12_4"],
          ["Long tasks", "Keeps a to-do list, notes in files, and helpers (sub-agents)", "12_5"],
        ], [1.4, 4.3, 1.1]),
        note([
          "Every demo uses the same shop: Asha Rao and the mouse that stopped working",
          "Deep means more model calls: slower and costlier, so use it when the task needs it",
        ]),
      ],
    },
    {
      title: "Reflection: Write, Critique, Rewrite",
      demo: "python 12_1_reflection.py",
      blocks: [
        intro("A writer (gpt-4o-mini) drafts a reply to Asha; a stricter critic (gpt-4o) scores it against a checklist\nBelow 9 out of 10, the writer rewrites it using the critique - at most 3 rounds"),
        code(
`for round_number in range(1, MAX_ROUNDS + 1):
    critique = critic.with_structured_output(Critique).invoke(checklist + facts + reply)
    if critique.score >= GOOD_ENOUGH or round_number == MAX_ROUNDS:
        break
    reply = writer.invoke(reply + "Rewrite it. Fix this: " + critique.fixes)`),
        code(
`DRAFT 1     "... you are still within the 7-day return period ..."
CRITIQUE 1  score 3/10 - wrong: delivered 20 November, so the return period is over
DRAFT 2     "... the return period has passed, but your mouse is under the 6-month warranty.
             Reply with a photo and we ship a replacement within 3 working days."
CRITIQUE 2  score 9/10 -> good enough, stop`, 8.5, "Our run"),
        note([
          "The checklist is the key: the critic can only catch what the checklist asks for",
          "The last round only scores, never rewrites: the final reply has always been checked",
        ]),
      ],
    },
    {
      title: "Plan, Do, Re-Plan",
      demo: "python 12_2_plan_execute_replan.py",
      blocks: [
        intro("A planner (gpt-4o) writes the steps; the agent does one step at a time with tools\nAfter every step the planner looks at the plan again"),
        { type: "chain", size: 10.5, items: ["📝 Plan", "🛠️ Do one step", "🔄 Re-plan", "✅ Done: plan is empty"] },
        code(
`PLAN      1 look up her order | 2 check the policy | 3 refund if allowed | 4 email her
DOING 1   look_up_orders  -> Mouse, delivered 2026-11-20
DOING 2   read_policy     -> Mouse: 7-day return period
NEW PLAN  4 email Asha that a refund is not possible          <- refund step dropped
DOING 4   send_email`, 8.5, "Our run: Asha wants her money back"),
        note([
          "Without re-planning, the agent would have tried a refund the policy does not allow",
          "issue_refund also checks the dates itself: the model decides, the code enforces",
          "The tools read the real shop data from module 10: shop.db and the FAQ",
        ]),
      ],
    },
    {
      title: "Step by Step, or Plan First?",
      demo: "Concept",
      blocks: [
        intro("Two ways to run an agent - and most real agents mix them"),
        table(["", "Step by step (ReAct)", "Plan first (12_2)"], [
          ["How it works", "Decides each step from the last result", "Writes all the steps first, then works through them"],
          ["Good for", "Short tasks with surprises", "Longer tasks with clear steps"],
          ["Watch out", "Can wander off the task", "The plan goes stale - so re-plan"],
          ["Seen in", "06, 10_9, 11_5", "12_2, 12_5 (to-do list)"],
        ], [1.4, 2.8, 2.8]),
        note(["12_2 mixes both: a plan for the case, and step by step inside each plan step"]),
      ],
    },
    {
      title: "Remembering Past Cases",
      demo: "python 12_3_episodic_memory.py",
      blocks: [
        intro("The agent keeps 10 past shop tickets in ChromaDB\nFor a new question it recalls the 2 most similar, answers, then stores it - unchecked (12_4 fixes that)"),
        table(["Long-term memory", "Like a person remembering ...", "In this module"], [
          ["Episodic", "what happened", "12_3: past tickets"],
          ["Semantic", "facts", "12_4: lessons"],
          ["Procedural", "how to do things", "prompts and checklists"],
        ], [1.4, 2.7, 2.7]),
        code(
`Asha: "My mouse was delivered on 20 November and has stopped working"
  recalled: Mouse scroll wheel stopped after 2 months -> under warranty, photo, replacement
  answer:   still under the 6-month warranty - send a photo and we will replace it
  memory:   10 -> 11 tickets
Next customer: "my mouse from last month just died"  -> recalls Asha's case`, 8.5, "Our run"),
      ],
    },
    {
      title: "Learning From Mistakes",
      demo: "python 12_4_learning_from_mistakes.py",
      blocks: [
        intro("A judge checks each answer against our FAQ - the agent never sees the FAQ\nOnly a wrong answer leaves a lesson: the correct fact"),
        code(
`Q1  How long is the warranty on a mouse?
    A: one year from the date of purchase                      score 0/10
    LESSON STORED: The warranty on a mouse is 6 months from delivery.
Q2  My mouse is 8 months old and has broken. Is it still under warranty?
    lesson used -> A: only 6 months, so it is no longer covered    score 7/10`, 8.5, "Our run"),
        note([
          "**Knowing when to doubt:** the agent said \"one year\" just as confidently as a true fact",
          "So ask for a confidence score too, and check or hand over to a person when it is low",
          "Store only facts the judge confirmed - never the agent's own guesses",
          "This is not fine-tuning: the model does not change, the lesson is looked up each time",
        ]),
      ],
    },
    {
      title: "A Deep Research Agent",
      demo: "python 12_5_deep_research_agent.py",
      blocks: [
        intro("A normal tool loop plus four extras - the recipe behind Claude Code and Deep Research"),
        table(["Extra", "Tool", "Why"], [
          ["To-do list", "write_todos", "Keeps track of a long task"],
          ["Files", "write_file, read_file", "Long notes stay out of the conversation"],
          ["Sub-agents", "research", "A fresh, empty context each; here one after another"],
          ["A detailed prompt", "MAIN_PROMPT", "Says how to use the other three"],
        ], [1.4, 1.6, 3.0], 10.5),
        code(
`TO-DO     3 research questions | write report
research  -> sub-agent: 2-3 web searches -> notes/1.md, notes/2.md, notes/3.md
TO-DO     [x] [x] [x] | write report
read_file x 3 -> write_file report.md:  Logitech M185, TECKNET, Redragon M612, ...`, 8.5, "Our run: which budget wireless mice should our shop stock?"),
      ],
    },
    {
      title: "Putting It All Together",
      demo: "Concept",
      blocks: [
        intro("Memory feeds the plan, the plan guides the work, reflection checks it\nIf it is not good enough, the agent plans again"),
        { type: "chain", size: 11, items: ["🧠 Memory", "📝 Plan", "🛠️ Do", "🔍 Check"] },
        { type: "text", size: 11, italic: true, align: "center", text: "not good enough? plan again" },
        note([
          "Use each extra only when the task needs it: every one costs more model calls",
          "A simple question: one LLM call; a data lookup: a tool agent; a long, open task: a deep agent",
          "Keep safety limits: MAX_ROUNDS = 3 in 12_1, at most 6 steps in 12_2, max_steps = 20 in 12_5",
          "Store only checked facts in memory, so mistakes are not remembered as truth",
        ]),
      ],
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: A Thoughtful Library Agent",
      demo: "12_deep_agents/12_6_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. Reflection: an overdue reminder checked against a checklist.", "2. Plan, do, re-plan when Sapiens has no copies.", "3. Episodic memory: recall 2 similar past waiver cases."],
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
      title: "Module 12 Summary",
      subtitle: "What you built",
      built: [
        { tag: "12_1", title: "Reflection", text: "Write, critique, rewrite until 9/10" },
        { tag: "12_2", title: "Plan and re-plan", text: "The refund step dropped when the policy said no" },
        { tag: "12_3", title: "Episodic memory", text: "Past tickets recalled from ChromaDB" },
        { tag: "12_4", title: "Learning from mistakes", text: "A judge's correction becomes a lesson" },
        { tag: "12_5", title: "A deep research agent", text: "To-do list, files and sub-agents" },
      ],
      takeaways: [
        "Check the work: a critic with a clear checklist",
        "Re-plan after every step: facts change plans",
        "Recall past cases; store only checked facts",
        "An LLM sounds sure even when it is guessing",
        "Deep agents cost more calls: use them for long tasks",
      ],
      next: "Module 13: CrewAI",
    },
  ],
};
