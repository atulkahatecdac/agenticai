// Ported from the hand-edited deck (2026-12-04): the .pptx is the final word, layouts here are close, not exact.
// Slides 2-12 were made by hand in PowerPoint (yellow note boxes, screenshots); this file keeps their text and pictures.
const note = (text, size = 12.5) => ({ type: "callout", style: "note", size, text });

module.exports = {
  section: "Module 09 – LangSmith",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 09",
      title: "LangSmith: Tracing, Testing and Evaluation",
      subtitle: "See inside every run, keep a list of test questions, and check whether a change made things better or worse",
      goals: [
        { icon: "FaEye", title: "Trace", text: "see every step, prompt, token and second" },
        { icon: "FaDatabase", title: "Keep test questions", text: "questions with the answers we expect" },
        { icon: "FaGavel", title: "Score automatically", text: "a simple rule and an LLM judge" },
        { icon: "FaChartLine", title: "Compare versions", text: "buggy v1 vs fixed v2, friendly vs short" },
      ],
      agenda: [
        "Why we need tracing",
        "Terms and enabling tracing",
        "Tracing a LangGraph agent",
        "Evaluation datasets",
        "Automated evaluation",
        "Regression testing",
        "A/B testing",
        "Human feedback and monitoring",
      ],
    },

    // ---------------------------------------------------------------- why tracing
    {
      title: "LangSmith – Tracing, Testing, and Evaluation",
      split: [1, 1.25],
      left: [
        { type: "bullets", size: 13, items: [
          "Observe what an AI application does",
          "Identify why an agent produces an incorrect answer",
          "Test an agent against a fixed set of questions",
          "Compare different versions of an agent",
          "Monitor an agent after deployment",
        ] },
        note(
`Summary
An AI application may produce an incorrect answer even when the application itself is running perfectly
We need visibility into what happened inside it
LangSmith helps us observe, evaluate and monitor LLM applications`, 12),
      ],
      right: [
        { type: "image", src: "langsmith_insurance_assistant.png", alt: "Car insurance support assistant: customer lookup, policy lookup, LangGraph assistant; LangSmith observes the whole process" },
      ],
    },
    {
      title: "What Happens Inside an AI Application?",
      split: [1, 1],
      left: [
        { type: "text", text: "Consider this situation", size: 13 },
        { type: "bullets", size: 13, items: [
          "Customer: Rahul Sharma",
          "Insurance plan: Comprehensive",
          "Question: Is windscreen damage covered?",
          "Assistant answer: No, it is not covered.",
          "Actual policy: Windscreen damage is covered.",
        ] },
      ],
      right: [
        { type: "heading", text: "Why?" },
        note(
`Possible reasons
1.  Incorrect customer information
2.  Wrong policy document
3.  Incorrect prompt
4.  Incorrect reasoning by the LLM`, 13),
        { type: "callout", style: "dark", size: 13, text: "Knowing that an answer is wrong is not enough – We must identify why it happened" },
      ],
    },
    {
      title: "LangSmith Terminology: Project, Runs, Traces, Feedback",
      titleSize: 24,
      blocks: [
        { type: "table", size: 12, widths: [1.3, 2.6, 2.0], headColor: "4472C4", head: ["Term", "Meaning", "Insurance example"], rows: [
          ["Project", "Collection of application runs", "Insurance assistant"],
          ["Run", "One step inside a trace (also called a span)", "Customer lookup"],
          ["Trace", "Complete execution of a request", "Rahul's entire query"],
          ["Feedback", "Human assessment of output", "Thumbs-down"],
        ] },
        { type: "image", src: "langsmith_project_trace_runs.png", alt: "Project: insurance assistant -> traces for Rahul's and Neha's questions -> runs: customer lookup, policy lookup, LLM response" },
      ],
    },

    // ---------------------------------------------------------------- tracing
    {
      title: "Enabling LangSmith Tracing – “Instrumenting” an AI Application",
      titleSize: 22,
      demo: "09_1_langsmith_tracing.py",
      split: [1, 1.05],
      left: [
        { type: "text", text: "Three steps", size: 13 },
        { type: "steps", titleSize: 12, items: [
          "Create a LangSmith account",
          "Obtain an API key (After login -> Settings -> API Keys)",
          "Enable tracing in the Python application",
        ] },
        { type: "text", text: "After running the code, open LangSmith > Tracing > insurance-support-demo", size: 11 },
        { type: "image", src: "langsmith_tracing_screenshot.png", alt: "LangSmith Tracing page listing the insurance_question_preparation and ChatOpenAI runs" },
      ],
      right: [
        { type: "code", caption: "Code", size: 9, code:
`from dotenv import load_dotenv
load_dotenv(override=True)

# Automatic: every LangChain call is traced
llm.invoke("Explain car insurance ...")
…
# Trace a function written by us.
@traceable(name="insurance_question_preparation")
def prepare_question(question: str):` },
        { type: "code", caption: ".env file", size: 9, code:
`LANGSMITH_TRACING=true
LANGSMITH_API_KEY=your_key
LANGSMITH_PROJECT=insurance-support-demo` },
      ],
    },
    {
      title: "Trace a LangGraph Application (Insurance Assistant)",
      demo: "09_2_trace_langgraph_agent.py",
      blocks: [
        { type: "chain", size: 13, items: ["START", "lookup_customer", "load_policy", "generate_answer", "END"] },
        { type: "cols", ratio: [1, 1], cols: [
          [
            { type: "bullets", size: 12.5, items: [
              "Each node performs one task",
              "LangSmith records the graph execution",
              "Inspect the input and output of each node",
            ] },
            { type: "image", src: "langsmith_node_io_screenshot.png", h: 1.9, alt: "LangSmith trace: input question and output fields, plan Comprehensive but policy_text from the Basic policy" },
          ],
          [
            note(
`Run Rahul’s question using policy version v1

Now investigate: Rahul has Comprehensive insurance, but the application loads the Basic policy

Which node introduced the error?`, 12.5),
          ],
        ] },
      ],
    },

    // ---------------------------------------------------------------- evaluation
    {
      title: "Creating an Evaluation Dataset",
      demo: "09_3_create_evaluation_dataset.py",
      split: [1.2, 1],
      left: [
        { type: "text", text: "An evaluation dataset contains", size: 13 },
        { type: "bullets", size: 12.5, items: [
          "Inputs: Information given to the assistant",
          "Expected Output: Reference answers used to check the assistant's answers",
        ] },
        { type: "text", text: "Example (4 of the 6 questions; the other 2 are edge cases)", size: 10.5 },
        { type: "table", size: 10.5, widths: [1.2, 1.5, 2.1], headColor: "000000", head: ["Customer", "Question", "Expected answer"], rows: [
          ["Rahul (C001)", "Windscreen covered?", "Yes, subject to Rs. 1,000 excess"],
          ["Neha (C002)", "Windscreen covered?", "No"],
          ["Amit (C003)", "Flood damage covered?", "Yes, subject to policy conditions"],
          ["Sara (C004)", "Flood damage covered?", "No"],
        ], firstBold: false },
      ],
      right: [
        note(
`Test case types
•  Golden examples – ordinary questions with known answers
•  Edge cases – difficult questions, over-generalizations or requests for guarantees`),
        { type: "text", text: "Note: Creating a dataset does not run the assistant or evaluate its answers. It prepares a reusable test set for the next step", size: 11.5 },
      ],
    },
    {
      title: "Automated Evaluation",
      demo: "09_4_automated_evaluation.py",
      blocks: [
        { type: "cols", ratio: [1, 1], cols: [
          [
            { type: "text", text: "Three approaches", size: 12.5 },
            { type: "steps", titleSize: 11.5, items: [
              "Built-in evaluator templates in LangSmith",
              "Heuristic evaluators – Python rules for length, format and keywords",
              "LLM-as-judge – another LLM checks whether the answer matches the expected meaning",
            ] },
          ],
          [
            note(
`Example
Expected: Windscreen is covered, subject to Rs. 1,000 excess
Actual:   Windscreen is not covered

Judge:    Incorrect`, 12),
          ],
        ] },
        { type: "image", src: "langsmith_automated_evaluation.png", alt: "Evaluation dataset -> LangGraph assistant v2 -> heuristic and LLM-judge evaluators -> LangSmith experiment" },
      ],
    },
    {
      title: "Application Regression Testing",
      demo: "09_5_prompt_regression_testing.py",
      split: [1, 1.25],
      left: [
        { type: "text", size: 12.5, text:
`Did the application change help?

Run two versions on exactly the same test dataset

V1: Buggy policy selection – Always loads Basic policy
V2: Correct policy selection – Loads policy based on customer plan` },
        { type: "bullets", size: 12.5, items: [
          "Same evaluation dataset",
          "Same LLM evaluator",
          "Different application versions",
          "Our run: v1 4/6 correct, v2 6/6 correct",
        ] },
      ],
      right: [
        note("Test every application change against the same test dataset"),
        { type: "image", src: "langsmith_regression_v1_v2.png", alt: "v1 (always Basic policy) and v2 (policy by plan) run on the same dataset with the same LLM judge; LangSmith compares scores" },
      ],
    },
    {
      title: "A/B Testing",
      demo: "09_6_ab_testing.py",
      blocks: [
        { type: "cols", ratio: [1.1, 1], cols: [
          [
            { type: "text", text: "Which assistant behavior is better?", size: 12.5 },
            { type: "bullets", size: 12.5, items: [
              "Variant A: Friendly, explains in detail",
              "Variant B: Short and direct",
            ] },
            { type: "text", size: 12.5, text:
`Run both versions on the same dataset
Score both with the same two scorers as 09_4
Our run: both 6/6 correct; only B stayed short` },
          ],
          [
            note(
`Regression testing checks whether a change broke correctness

A/B testing compares alternatives to determine which performs better`),
          ],
        ] },
        { type: "image", src: "langsmith_ab_testing.png", alt: "Variant A (friendly) and variant B (short) on the same dataset, scored for conciseness and correctness" },
      ],
    },

    // ---------------------------------------------------------------- feedback and monitoring
    {
      title: "Human Feedback and Annotation",
      demo: "09_7_human_feedback.py",
      split: [1.05, 1],
      left: [
        { type: "text", size: 12.5, text:
`Thumbs-up / thumbs-down
Numerical ratings
Reviewer comments and corrected answers
Add incorrect real-world answers to the evaluation dataset` },
        { type: "text", size: 12.5, text:
`Example
Customer: “I have Comprehensive insurance. Is my windscreen covered?”
Assistant: “No.”

Reviewer: Incorrect – covered, subject to Rs. 1,000 excess.` },
      ],
      right: [
        note(
`Today's incorrect answer can become tomorrow's test case

Human preference data may later contribute to RLHF or DPO workflows`),
        { type: "image", src: "langsmith_human_feedback_screenshot.png", alt: "LangSmith run insurance-human-feedback with a human_rating feedback score" },
      ],
    },
    {
      title: "Production Monitoring",
      subtitle: "Monitor the assistant after deployment",
      blocks: [
        { type: "table", size: 12, widths: [1, 1], headColor: "000000", head: ["Metric", "Question"], rows: [
          ["Latency", "Is it fast enough?"],
          ["Error rate", "How often does it fail?"],
          ["Token usage", "How many tokens are consumed?"],
          ["Cost", "What does each run cost?"],
          ["Quality / feedback", "Are answers getting worse?"],
        ] },
      ],
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Evaluate the Library Assistant",
      demo: "09_langsmith/09_8_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. Trace a 3-step assistant; find the slowest step.", "2. Create the dataset library-assistant-eval (5 examples).", "3. evaluate() with a length rule and an LLM judge.", "4. Buggy v1 vs fixed v2 in the experiment view."],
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
      title: "Module 09 Summary",
      subtitle: "What you built",
      built: [
        { tag: "trace", title: "Traces", text: "An LLM call, your own function and a LangGraph agent" },
        { tag: "data", title: "A test dataset", text: "Golden examples plus edge cases" },
        { tag: "judge", title: "Scorers", text: "A rule and an LLM judge" },
        { tag: "A/B", title: "Comparisons", text: "Buggy v1 vs fixed v2, friendly vs short" },
      ],
      takeaways: [
        "Trace first: you can't fix what you can't see",
        "A fixed dataset makes versions comparable",
        "Rules check the form; an LLM judge checks the meaning",
        "Test every change on the same dataset",
        "Watch quality, not just uptime",
      ],
      next: "Module 10: Model Context Protocol (MCP)",
    },
  ],
};
