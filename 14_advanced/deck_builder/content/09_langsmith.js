const M = "09_langsmith/";

module.exports = {
  section: "Module 09 – LangSmith",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 09",
      title: "LangSmith: Tracing, Testing and Evaluation",
      subtitle: "See inside every run, build a test dataset, and measure whether a change made things better or worse",
      goals: [
        { icon: "FaEye", title: "Trace", text: "see every step, prompt, token and second" },
        { icon: "FaDatabase", title: "Build a dataset", text: "test questions with expected answers" },
        { icon: "FaGavel", title: "Score automatically", text: "a rule check and an LLM judge" },
        { icon: "FaChartLine", title: "Compare versions", text: "prompt regression and A/B tests" },
      ],
      agenda: [
        "The four steps",
        "Tracing",
        "Evaluation datasets",
        "Rules and LLM-as-a-judge",
        "Prompt regression testing",
        "A/B testing",
        "Human feedback and monitoring",
      ],
    },
    {
      title: "The Four Steps",
      subtitle: "One support bot and one dataset, all the way through the module",
      demo: "Concept",
      blocks: [
        { type: "flow", items: [
          { icon: "FaEye", label: "1. Trace", caption: "See what happened  (09_1, 09_2)" },
          { icon: "FaDatabase", label: "2. Dataset", caption: "Fixed test questions  (09_3)" },
          { icon: "FaGavel", label: "3. Evaluate", caption: "Score every answer  (09_4)", color: "coral" },
          { icon: "FaCodeCompare", label: "4. Compare", caption: "Old vs new version  (09_5, 09_6)", color: "teal" },
        ] },
        { type: "callout", eyebrow: "The bot", text: "A customer-support assistant that answers from a short shop policy: returns within 30 days if unused, refunds for shipping delays, 10% off bulk orders. The policy lives in 09_langsmith/support_bot.py." },
      ],
    },

    // ---------------------------------------------------------------- tracing
    {
      title: "Tracing with LangSmith",
      subtitle: "Set two environment variables – every LangChain and LangGraph call is then recorded",
      demo: M + "09_1_langsmith_tracing.py",
      split: [1, 1.1],
      left: [
        { type: "flow", items: [
          { icon: "FaDiagramProject", label: "Your app", caption: "LangChain / LangGraph" },
          { icon: "FaCloudArrowUp", label: "LangSmith", caption: "Receives each run", color: "coral" },
          { icon: "FaChartColumn", label: "Web UI", caption: "Traces you can click", color: "teal" },
        ] },
        { type: "code", caption: ".env", code:
`LANGSMITH_TRACING=true
LANGSMITH_API_KEY=<key from smith.langchain.com>` },
      ],
      right: [
        { type: "code", caption: "Three ways to use it", code:
`# 1. automatic - nothing to add
llm.invoke("What is a p-value?")

# 2. trace your own function too
@traceable(name="answer_question")
def answer_question(question): ...

# 3. add a name, tags and metadata
llm.invoke("...", config={
    "run_name": "confidence_interval",
    "tags": ["demo"],
    "metadata": {"user_id": "student-1"}})` },
      ],
    },
    {
      title: "Reading a Trace",
      subtitle: "A LangGraph agent's run, step by step – exactly as LangSmith shows it",
      demo: M + "09_2_trace_langgraph_agent_end_to_end.py",
      split: [1.4, 1],
      left: [
        { type: "code", caption: "\"Which has more people, Japan or France?\"", code:
`LangGraph                      4.1 s  262 tokens
├─ agent → ChatOpenAI          2.4 s  asks for 2 tools
├─ tools → get_population("Japan")    123 million
├─ tools → get_population("France")   68 million
└─ agent → ChatOpenAI          1.6 s  writes the answer` },
      ],
      right: [
        { type: "bullets", size: 11.5, items: [
          "Click any step to see its exact input and output",
          "Find the slow step from the timings",
          "Find the expensive step from the tokens",
          "See which tool was called, with which arguments",
        ] },
        { type: "callout", eyebrow: "Why", text: "When an agent gives a wrong answer, the trace shows which step went wrong." },
      ],
    },

    // ---------------------------------------------------------------- evaluation
    {
      title: "Evaluation Datasets",
      subtitle: "A fixed list of test questions with the answers we expect – run every version against it",
      demo: M + "09_3_creating_evaluation_datasets.py",
      split: [1, 1.2],
      left: [
        { type: "icons", d: 0.38, size: 11, items: [
          { icon: "FaMedal", title: "Golden examples", text: "Clear questions with one correct answer" },
          { icon: "FaTriangleExclamation", title: "Edge cases", text: "Questions that try to trip the bot up", color: "coral" },
        ] },
        { type: "table", size: 10, widths: [2.6, 1.2], head: ["Edge case in our dataset", "Expected"], rows: [
          ["Used blender, bought 10 days ago", "No return"],
          ["\"I want my money back.\"", "Ask for details"],
        ] },
      ],
      right: [
        { type: "code", caption: "Each example: input, expected output, a label", code:
`EXAMPLES = [
  {"inputs":   {"question": "60 units - any discount?"},
   "outputs":  {"answer": "Yes - 10% off for 50+."},
   "metadata": {"type": "golden"}},
  ...
]

client = Client()
dataset = client.create_dataset(DATASET_NAME)
client.create_examples(dataset_id=dataset.id,
                       examples=EXAMPLES)` },
      ],
    },
    {
      title: "Scoring Answers: Rules and an LLM Judge",
      subtitle: "evaluate() runs the bot on every question, then passes each answer to your evaluators",
      demo: M + "09_4_langsmith_llm_as_judge.py",
      split: [1.2, 1],
      left: [
        { type: "code", caption: "Two evaluators, one evaluate() call", code:
`def is_short(outputs):                      # a RULE
    return len(outputs["answer"].split()) <= 60

def correct(inputs, outputs, reference_outputs):
    prompt = f"""Does the bot's answer mean the same
as the expected answer? ...
Expected answer: {reference_outputs['answer']}
Bot's answer: {outputs['answer']}"""
    verdict = judge.invoke(prompt)      # gpt-4o, structured
    return {"score": verdict.correct,
            "comment": verdict.reason}

evaluate(predict, data=DATASET_NAME,
         evaluators=[is_short, correct])` },
      ],
      right: [
        { type: "compare", size: 10.5, cols: [
          { title: "Rule", color: "navy", items: ["Free and instant", "Length, JSON, keywords", "Blind to meaning"] },
          { title: "LLM judge", color: "teal", items: ["Costs a call", "Correct? Relevant? Tone?", "Understands meaning"] },
        ] },
        { type: "text", size: 10.5, color: "slate", text: "The judge (gpt-4o) is stronger than the bot (gpt-4o-mini), so it can catch the bot's mistakes." },
      ],
    },
    {
      title: "Prompt Regression Testing",
      subtitle: "Same dataset, same judge, two prompts – did the change help or hurt?",
      demo: M + "09_5_prompt_regression_testing.py",
      split: [1, 1.1],
      left: [
        { type: "flow", items: [
          { icon: "FaDatabase", label: "Same dataset", caption: "5 questions" },
          { icon: "FaCodeCompare", label: "Prompt v1 / v2", caption: "One experiment each" },
          { icon: "FaGavel", label: "Same judge", caption: "Same scoring", color: "coral" },
        ] },
        { type: "callout", eyebrow: "Treat prompts like code", text: "Every prompt change runs the same tests before it ships." },
      ],
      right: [
        { type: "table", size: 11, widths: [2.2, 1.3], head: ["Prompt", "Correct (demo run)"], rows: [
          ["v1: no policy in the prompt", "2 / 5"],
          ["**v2: policy pasted in**", "**4 / 5**"],
        ] },
        { type: "text", size: 10.5, color: "slate", text: "In LangSmith: open the dataset, tick both experiments, click Compare – you see each question's two answers side by side." },
      ],
    },
    {
      title: "A/B Testing",
      subtitle: "Both answers are correct – which one do customers prefer?",
      demo: M + "09_6_ab_testing.py",
      split: [1, 1.2],
      left: [
        { type: "compare", size: 10.5, cols: [
          { title: "A: short", color: "navy", items: ["\"Reply in one short sentence.\""] },
          { title: "B: friendly", color: "teal", items: ["\"Be warm and friendly, in 2-3 sentences.\""] },
        ] },
        { type: "text", size: 11, text: "The judge sees **both** answers to the same question and picks one. In our run, B won 5 out of 5." },
        { type: "text", size: 10.5, color: "slate", text: "You could also compare two models, with vs without a tool, or one step vs several." },
      ],
      right: [
        { type: "code", caption: "Two experiments, then one pairwise judge", code:
`results_a = evaluate(predict_a, data=DATASET_NAME,
                     experiment_prefix="ab-short")
results_b = evaluate(predict_b, data=DATASET_NAME,
                     experiment_prefix="ab-friendly")

evaluate_comparative(
    (results_a.experiment_name,
     results_b.experiment_name),
    evaluators=[preference])   # judge picks A or B` },
      ],
    },

    // ---------------------------------------------------------------- concepts
    {
      title: "Human Feedback on Runs",
      subtitle: "People review real answers; their judgements become test and training data",
      demo: "Concept",
      split: [1, 1.1],
      left: [
        { type: "tiles", cols: 2, size: 10, titleSize: 11, items: [
          { icon: "FaThumbsUp", title: "Thumbs up / down" },
          { icon: "FaStar", title: "A rating (1–5)" },
          { icon: "FaPen", title: "A better answer" },
          { icon: "FaCodeCompare", title: "A preference: A or B" },
        ] },
      ],
      right: [
        { type: "text", size: 11.5, text: "In LangSmith, feedback is attached to a run. Filter for the bad answers and add them to your dataset – the next version gets tested on them." },
        { type: "callout", eyebrow: "Later", text: "Collected preferences are what RLHF and DPO train on (Module 17)." },
      ],
    },
    {
      title: "Production Monitoring",
      subtitle: "Catch slow answers, failures, rising cost and falling quality before users do",
      demo: "Concept",
      split: [1.1, 1],
      left: [
        { type: "table", size: 10.5, widths: [1.3, 2.4], head: ["Watch", "Question it answers"], rows: [
          ["Latency", "Is it fast enough?"],
          ["Error rate", "How often does it fail?"],
          ["Tokens and cost", "How much does it cost per day?"],
          ["Quality scores", "Are answers getting worse?"],
          ["User feedback", "Are users happy?"],
        ] },
      ],
      right: [
        { type: "callout", eyebrow: "Remember", text: "Monitor quality, not just uptime – an agent can be up, fast and wrong." },
      ],
    },
    {
      kind: "summary",
      title: "Module 09 Summary",
      subtitle: "What you built",
      built: [
        { tag: "trace", title: "Traces", text: "An LLM call, your own function and a LangGraph agent" },
        { tag: "data", title: "A test dataset", text: "Golden examples plus edge cases" },
        { tag: "judge", title: "Evaluators", text: "A rule check and an LLM judge" },
        { tag: "A/B", title: "Comparisons", text: "Prompt v1 vs v2, short vs friendly" },
      ],
      takeaways: [
        "Trace first: you can't fix what you can't see",
        "A fixed dataset makes versions comparable",
        "Check with rules; judge meaning with an LLM",
        "Test every prompt change like a code change",
        "Monitor quality, not just uptime",
      ],
      next: "Module 10: Model Context Protocol (MCP)",
    },
  ],
};
