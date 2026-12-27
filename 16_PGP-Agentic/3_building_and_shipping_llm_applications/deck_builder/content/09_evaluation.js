const M = "09_evaluation/";

module.exports = {
  section: "Session 9 – Evaluating GenAI Applications",
  slides: [
    {
      kind: "opener",
      eyebrow: "Session 9",
      title: "Evaluating GenAI Applications",
      subtitle: "How do you know the bot is good – and that your last change didn't break it?",
      goals: [
        { icon: "FaListCheck", title: "Test sets", text: "questions with the facts a right answer needs" },
        { icon: "FaGavel", title: "LLM as a judge", text: "a model marks the answers" },
        { icon: "FaMagnifyingGlass", title: "Measure the search", text: "hit rate, MRR and RAGAS" },
        { icon: "FaChartLine", title: "Compare and watch", text: "A vs B, and tracing" },
      ],
      agenda: [
        "Why evaluate?",
        "A test set",
        "LLM as a judge",
        "Is the search finding the right thing?",
        "RAGAS: four scores for RAG",
        "Compare two versions",
        "Tracing with LangSmith",
        "Exercise: evaluate the library bot",
      ],
    },
    {
      kind: "explainer",
      title: "Why Evaluate?",
      demo: "Concept",
      what: "LLM answers change with every prompt, model or data change. Without tests you only find out from unhappy customers.",
      flow: [
        { icon: "FaPenToSquare", label: "Change" },
        { icon: "FaListCheck", label: "Run the tests" },
        { icon: "FaChartLine", label: "Compare scores" },
        { icon: "FaRocket", label: "Ship (or not)" },
      ],
      why: [
        "Catch a break before customers do.",
        "Settle design choices with numbers.",
        "Same idea as unit tests for normal code.",
      ],
      exampleTitle: "What we measure",
      trace:
`The answer    right facts?          test set, judge
              made up anything?     judge (faithful)
The search    found the right text? hit rate, MRR
Both          four scores           RAGAS
In use        what happened?        tracing`,
      takeaway: "No numbers, no shipping.",
    },
    {
      kind: "explainer",
      title: "A Test Set",
      demo: M + "09_1_test_set.py",
      split: [1, 1.25],
      what: "Write down questions and the words a right answer must contain. Run the bot on all of them and count the passes.",
      why: [
        "Cheap: no extra LLM calls to mark.",
        "Re-run after every change.",
        "But strict: \"six months\" fails a check for \"6\".",
      ],
      exampleTitle: "8 questions",
      code:
`TEST_SET = [
    {"question": "How long is the warranty on a mouse?",
     "must_contain": ["6"]},
    {"question": "How is a cash on delivery order refunded?",
     "must_contain": ["NEFT"]},
    ...                                   # 8 in all
]
for test in TEST_SET:
    answer = shop_bot(test["question"])
    ok = all(word.lower() in answer.lower()
             for word in test["must_contain"])

# PASS  Who picks up my return?
#       Our courier partner ShipFast picks up returned products.
# Score: 8/8 passed`,
      codeSize: 8.5,
      takeaway: "Questions + must-have facts = a test set.",
    },
    {
      kind: "explainer",
      title: "LLM as a Judge",
      demo: M + "09_2_llm_judge.py",
      split: [1, 1.25],
      what: "A stronger model compares each answer with a reference answer written by a person, gives a score from 1 to 5 and says why.",
      flow: [
        { icon: "FaCircleQuestion", label: "Question" },
        { icon: "FaRobot", label: "Bot answer" },
        { icon: "FaGavel", label: "gpt-4o judge" },
      ],
      why: [
        "Understands \"six months\" = \"6 months\".",
        "Also asks: is every fact in the found text?",
        "Spot-check the judge against people now and then.",
      ],
      exampleTitle: "One mark",
      trace:
`Q:   Can I pay a Rs 8,000 order in EMIs?
Ref: No. No-cost EMI is only for credit card orders
     above Rs 10,000.
Bot: No, no-cost EMI is available only for orders
     above Rs 10,000.

Correctness 5/5, faithful: True - The bot correctly
stated that no-cost EMI is available only for
orders above Rs 10,000, aligning with the
reference answer and provided context.`,
      terms: "\"Every fact is in the found text\" is called **faithfulness** (the opposite of hallucination).",
      takeaway: "A model can mark meaning, not just words.",
    },
    {
      kind: "explainer",
      title: "Is the Search Finding the Right Thing?",
      demo: M + "09_3_retrieval_metrics.py",
      split: [1, 1.2],
      what: "A RAG answer is only as good as what was found. For 14 customer questions we know the right FAQ entry – where does it land?",
      why: [
        "hit@k: how often is it in the top k?",
        "MRR: how high up, on average (1 = always first)?",
        "Settles a design choice: what to store?",
      ],
      exampleTitle: "Store FAQ questions only, or question + answer?",
      trace:
`store               hit@1  hit@3    MRR
questions only        86%    93%   0.89
question + answer     71%    93%   0.83

"Do you take Paytm or GPay?"  -> FAQ 2
"Is my mouse still under guarantee?" -> FAQ 41
... 14 questions`,
      terms: "**MRR** = mean reciprocal rank: 1st place scores 1, 2nd 0.5, 3rd 0.33 ...",
      takeaway: "Here, questions only wins – short customer questions match short FAQ questions.",
    },
    { kind: "image", title: "How RAGAS Scores a RAG Answer", src: "ragas_pipeline.png", demo: M + "09_4_ragas.py", alt: "Question, search, found chunks and answer feed four RAGAS scores: faithfulness, answer relevancy, context recall and context precision" },
    {
      kind: "explainer",
      title: "RAGAS: Four Scores for RAG",
      demo: M + "09_4_ragas.py",
      split: [1, 1.2],
      what: "RAGAS uses an LLM to mark four things from 0 to 1. We score the same bot finding 1 sentence and finding 3.",
      why: [
        "Faithfulness: backed by the found text?",
        "Relevancy: answers the question?",
        "Precision: was the found text on topic?",
        "Recall: did it hold everything needed?",
      ],
      exampleTitle: "Warranty + refund question",
      right: [
        { type: "table", size: 10, widths: [2.2, 1.2, 1.2], head: ["Score", "Find 1", "Find 3"], rows: [
          ["Faithfulness", "1.0", "1.0"],
          ["Answer relevancy", "0.79", "0.89"],
          ["Context precision", "1.0", "1.0"],
          ["Context recall", "0.5", "1.0"],
        ] },
        { type: "trace", size: 8.5, trace:
`Find 1: ... Refund processing details are not
        specified in the provided policy.
Find 3: ... refunds are processed within 5 to 7
        working days after ... inspected.` },
      ],
      takeaway: "Low recall = the search missed something.",
    },
    {
      kind: "explainer",
      title: "Compare Two Versions",
      demo: M + "09_5_compare_versions.py",
      split: [1, 1.3],
      what: "Two prompts, the same test set, the same judge. Two questions are NOT in the policy – the right answer is \"I don't know\".",
      why: [
        "A: \"You are a helpful shop assistant.\"",
        "B: \"... using ONLY the policy, else say you don't know.\"",
        "The numbers decide which goes live.",
      ],
      exampleTitle: "Where they differ",
      trace:
`Q: Do you sell printers?
  A BAD  No, we do not sell printers.
  B OK   I don't know, but you can check with chat
         support for assistance.

Q: Do you have a shop in Delhi?
  A BAD  No, we don't have a physical shop in Delhi; ...
  B OK   I don't know. Please contact chat support ...

Version A: 3/5   Version B: 5/5`,
      terms: "Comparing two versions on the same tests is called an **A/B test** (or a regression test).",
      takeaway: "Version A made up facts; B said \"I don't know\".",
    },
    {
      kind: "explainer",
      title: "Tracing with LangSmith",
      demo: M + "09_6_tracing_with_langsmith.py",
      split: [1, 1.2],
      what: "Tests run before you ship. Tracing records every real request – the search, the prompt, the LLM call, tokens and time – so you can see what went wrong.",
      why: [
        "wrap_openai records every OpenAI call.",
        "@traceable records your own steps.",
        "Needs LANGSMITH_API_KEY in .env.",
      ],
      exampleTitle: "The setup",
      code:
`os.environ["LANGSMITH_TRACING"] = "true"
os.environ["LANGSMITH_PROJECT"] = "shop-assistant"
client = wrap_openai(OpenAI())

@traceable(name="search policy")
def search(question):
    return store.query(query_texts=[question],
                       n_results=3)["documents"][0]

@traceable(name="shop bot")
def shop_bot(question):
    found = search(question)
    return client.responses.create(...).output_text

# smith.langchain.com -> shop-assistant:
#   shop bot -> search policy -> LLM call (tokens, time)`,
      codeSize: 8.5,
      terms: "Seeing inside a running app like this is called **observability**.",
      takeaway: "Tests before shipping, traces after.",
    },
    {
      kind: "explainer",
      title: "Exercise: Evaluate the Library Bot",
      demo: M + "09_7_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Measure a WorldReads Library bot the same way.",
      whyTitle: "Your problems",
      why: [
        "1. A small RAG bot over library_rules.txt.",
        "2. 8 must-contain tests – the pass rate.",
        "3. Reference answers + a gpt-4o judge (1–5).",
        "4. Version B says \"I don't know\" – compare A and B.",
      ],
      exampleTitle: "Try with",
      trace:
`"How much is the fine per day?"
   must contain: "$0.50"

"Do you have a cafe?"
   right answer: I don't know`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Session 9 Summary",
      subtitle: "What you built",
      built: [
        { tag: "tests", title: "A test set", text: "8 questions, must-have facts: 8/8" },
        { tag: "judge", title: "LLM judge", text: "Scores 1–5 and a faithfulness check" },
        { tag: "search", title: "Search metrics", text: "hit@k and MRR settle a design choice" },
        { tag: "ragas", title: "RAGAS", text: "Find 1 vs find 3: recall 0.5 → 1.0" },
        { tag: "ab", title: "A vs B + tracing", text: "3/5 vs 5/5; every step in LangSmith" },
      ],
      takeaways: [
        "Write tests before you change anything",
        "A judge model marks meaning",
        "Measure the search and the answer separately",
        "Let the numbers pick the version",
        "Trace real requests after shipping",
      ],
      next: "Session 10: Fine-Tuning and PEFT",
    },
  ],
};

// Big, dark text for the projector (see big_text.js). Delete this line to go back to the normal size.
module.exports = require("../big_text").bigText(module.exports);
