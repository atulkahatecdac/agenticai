const M = "09_langsmith/";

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
        { icon: "FaChartLine", title: "Compare versions", text: "old prompt vs new, short vs friendly" },
      ],
      agenda: [
        "The four steps",
        "Tracing",
        "Reading a trace",
        "Test datasets",
        "Rules and an LLM judge",
        "Prompt regression testing",
        "A/B testing",
        "Human feedback and monitoring",
      ],
    },
    {
      kind: "explainer",
      title: "The Four Steps",
      demo: "Concept",
      what: "One support bot and one list of test questions, all the way through the module.",
      flow: [
        { icon: "FaEye", label: "Trace" },
        { icon: "FaDatabase", label: "Dataset" },
        { icon: "FaGavel", label: "Score" },
        { icon: "FaCodeCompare", label: "Compare" },
      ],
      whyTitle: "Which demo",
      why: [
        "Trace: see what happened (09_1, 09_2)",
        "Dataset: fixed test questions (09_3)",
        "Score: mark every answer (09_4)",
        "Compare: old vs new version (09_5, 09_6)",
      ],
      exampleTitle: "The bot's shop policy",
      trace:
`Returns:   within 30 days, if unused
Shipping:  delay over 7 working days
           -> refund the shipping fee
Bulk:      50+ units -> 10% off`,
      terms: "The policy lives in **09_langsmith/support_bot.py**; every demo uses it.",
      takeaway: "Trace it, test it, score it, compare it.",
    },

    // ---------------------------------------------------------------- tracing
    {
      kind: "explainer",
      title: "Tracing",
      demo: M + "09_1_langsmith_tracing.py",
      split: [1, 1.1],
      what: "Set two values in .env and every LangChain and LangGraph call is recorded in LangSmith – the prompt, the answer, the time and the tokens.",
      flow: [
        { icon: "FaDiagramProject", label: "Your app" },
        { icon: "FaCloudArrowUp", label: "LangSmith" },
        { icon: "FaChartColumn", label: "Web page" },
      ],
      why: [
        "See exactly what the LLM was sent.",
        "Find the slow step and the expensive step.",
        "No code change for LangChain – just the .env.",
      ],
      exampleTitle: "Three ways to use it",
      code:
`# .env
LANGSMITH_TRACING=true
LANGSMITH_API_KEY=<key from smith.langchain.com>

# 1. automatic - nothing to add
llm.invoke("What is a p-value?")

# 2. trace your own function too
@traceable(name="answer_question")
def answer_question(question): ...

# 3. add a name and tags
llm.invoke("...", config={"run_name": "ci",
                          "tags": ["demo"]})`,
      codeSize: 9,
      takeaway: "Two lines in .env, and every run is recorded.",
    },
    {
      kind: "explainer",
      title: "Reading a Trace",
      demo: M + "09_2_trace_langgraph_agent_end_to_end.py",
      split: [1, 1.35],
      what: "A trace shows a run as a tree: each step, how long it took, and how many tokens it used. Click a step to see its input and output.",
      whyTitle: "What to look for",
      why: [
        "The slowest step – from the times.",
        "The most expensive step – from the tokens.",
        "Which tool was called, with which arguments.",
        "Where a wrong answer started.",
      ],
      exampleTitle: "\"Japan or France – which has more people?\"",
      trace:
`LangGraph                       4.1 s  262 tokens
|- agent -> ChatOpenAI          2.4 s  asks for 2 tools
|- tools -> get_population("Japan")     123 million
|- tools -> get_population("France")     68 million
'- agent -> ChatOpenAI          1.6 s  writes the answer`,
      takeaway: "When an agent is wrong, the trace shows which step.",
    },

    // ---------------------------------------------------------------- evaluation
    {
      kind: "explainer",
      title: "Test Datasets",
      demo: M + "09_3_creating_evaluation_datasets.py",
      what: "A dataset is a fixed list of test questions with the answers we expect. Every version of the bot runs on the same list.",
      flow: [
        { icon: "FaCircleQuestion", label: "Question" },
        { icon: "FaCircleCheck", label: "Expected answer" },
        { icon: "FaTag", label: "Label" },
      ],
      why: [
        "**Golden:** clear questions, one right answer.",
        "**Edge cases:** questions that try to trip the bot.",
        "Same list every time, so versions compare fairly.",
      ],
      exampleTitle: "Five questions in our dataset",
      trace:
`golden: "60 units - any discount?"
        -> "Yes - 10% off for 50+."
golden: (2 more like this)
edge:   "Used blender, bought 10 days ago"
        -> "No return - it has been used."
edge:   "I want my money back."
        -> "Ask for the order details."`,
      terms: "In code: **client.create_dataset(name)** then **client.create_examples(...)**.",
      takeaway: "Fixed questions + expected answers = a fair test.",
    },
    {
      kind: "explainer",
      title: "Scoring Answers: Rules and an LLM Judge",
      demo: M + "09_4_langsmith_llm_as_judge.py",
      split: [1, 1.3],
      what: "evaluate() runs the bot on every test question, then hands each answer to your scoring functions.",
      whyTitle: "Two kinds of scorer",
      why: [
        "**A rule** – plain Python. Free, instant, but can't judge meaning.",
        "**An LLM judge** – asks a strong model \"same meaning as expected?\". Costs a call.",
        "The judge (gpt-4o) is stronger than the bot (gpt-4o-mini).",
      ],
      exampleTitle: "The code",
      code:
`def is_short(outputs):                    # a RULE
    return len(outputs["answer"].split()) <= 60

def correct(inputs, outputs, reference_outputs):
    prompt = f"""Does the bot's answer mean the same
as the expected answer? ...
Expected answer: {reference_outputs['answer']}
Bot's answer: {outputs['answer']}"""
    verdict = judge.invoke(prompt)    # gpt-4o
    return {"score": verdict.correct,
            "comment": verdict.reason}

evaluate(predict, data=DATASET_NAME,
         evaluators=[is_short, correct])`,
      codeSize: 9,
      takeaway: "Rules check the form; an LLM judge checks the meaning.",
    },
    {
      kind: "explainer",
      title: "Did My Prompt Change Help?",
      demo: M + "09_5_prompt_regression_testing.py",
      what: "Run the old prompt and the new prompt on the same questions, with the same judge. Then compare the scores.",
      flow: [
        { icon: "FaDatabase", label: "Same 5 questions" },
        { icon: "FaCodeCompare", label: "Prompt v1, v2" },
        { icon: "FaGavel", label: "Same judge" },
      ],
      why: [
        "A prompt change can quietly break old answers.",
        "Test every prompt change, like a code change.",
        "LangSmith shows both answers side by side.",
      ],
      exampleTitle: "Our run",
      right: [
        { type: "table", size: 11.5, widths: [2.6, 1.4], head: ["Prompt", "Correct"], rows: [
          ["v1: no policy in the prompt", "2 / 5"],
          ["**v2: policy pasted in**", "**4 / 5**"],
        ] },
      ],
      terms: "In LangSmith: open the dataset, tick both experiments, click **Compare**. This kind of check is called **regression testing**.",
      takeaway: "Same questions, same judge – only the prompt changes.",
    },
    {
      kind: "explainer",
      title: "Which Answer Do People Prefer?",
      demo: M + "09_6_ab_testing.py",
      split: [1, 1.2],
      what: "Sometimes both versions are correct. Then a judge sees both answers to the same question and picks the better one.",
      flow: [
        { icon: "FaA", label: "Short" },
        { icon: "FaB", label: "Friendly" },
        { icon: "FaGavel", label: "Judge picks" },
      ],
      why: [
        "A: \"Reply in one short sentence.\"",
        "B: \"Be warm and friendly, in 2-3 sentences.\"",
        "In our run, B won 5 out of 5.",
      ],
      whyTitle: "The two versions",
      exampleTitle: "The code",
      code:
`results_a = evaluate(predict_a, data=DATASET_NAME,
                     experiment_prefix="ab-short")
results_b = evaluate(predict_b, data=DATASET_NAME,
                     experiment_prefix="ab-friendly")

evaluate_comparative(
    (results_a.experiment_name,
     results_b.experiment_name),
    evaluators=[preference])   # judge picks A or B`,
      terms: "This is an **A/B test**. Try it for two models, or with and without a tool.",
      takeaway: "Both right? Let a judge pick the one people prefer.",
    },

    // ---------------------------------------------------------------- concepts
    {
      kind: "explainer",
      title: "Feedback from People",
      demo: "Concept",
      what: "People can mark real answers as good or bad. LangSmith attaches that feedback to the run, so you can find the bad ones later.",
      flow: [
        { icon: "FaThumbsUp", label: "User rates" },
        { icon: "FaFilter", label: "Find bad runs" },
        { icon: "FaDatabase", label: "Add to dataset" },
      ],
      why: [
        "Thumbs up or down, a 1–5 rating, or a better answer.",
        "Bad answers become new test questions.",
        "The next version is tested on them.",
      ],
      exampleTitle: "Example",
      trace:
`User:   "Can I return opened headphones?"
Bot:    "Yes, within 30 days."
Rating: thumbs down - "they were used!"
Action: add to the dataset as an edge case`,
      terms: "Later: collected preferences are what **RLHF** and **DPO** train on (Module 17).",
      takeaway: "Today's bad answer is tomorrow's test question.",
    },
    {
      kind: "explainer",
      title: "Watching It in Production",
      demo: "Concept",
      split: [1, 1.1],
      what: "Once real users arrive, keep watching five numbers. They warn you before users complain.",
      why: [
        "An agent can be up, fast – and wrong.",
        "Cost can creep up as prompts grow.",
        "Quality can drop when a model is updated.",
      ],
      exampleTitle: "Five things to watch",
      right: [
        { type: "table", size: 11, widths: [1.5, 2.6], head: ["Watch", "Question it answers"], rows: [
          ["Latency", "Is it fast enough?"],
          ["Error rate", "How often does it fail?"],
          ["Tokens and cost", "How much per day?"],
          ["Quality scores", "Are answers getting worse?"],
          ["User feedback", "Are users happy?"],
        ] },
      ],
      takeaway: "Watch quality, not just uptime.",
    },
    {
      kind: "summary",
      title: "Module 09 Summary",
      subtitle: "What you built",
      built: [
        { tag: "trace", title: "Traces", text: "An LLM call, your own function and a LangGraph agent" },
        { tag: "data", title: "A test dataset", text: "Golden examples plus edge cases" },
        { tag: "judge", title: "Scorers", text: "A rule and an LLM judge" },
        { tag: "A/B", title: "Comparisons", text: "Prompt v1 vs v2, short vs friendly" },
      ],
      takeaways: [
        "Trace first: you can't fix what you can't see",
        "A fixed dataset makes versions comparable",
        "Rules check the form; an LLM judge checks the meaning",
        "Test every prompt change like a code change",
        "Watch quality, not just uptime",
      ],
      next: "Module 10: Model Context Protocol (MCP)",
    },
  ],
};
