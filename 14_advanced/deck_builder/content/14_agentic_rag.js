// Ported from the hand-edited deck (2026-12-04): the .pptx is the final word, layouts here are close, not exact.
// DEMO lines are written as on the deck (the command to run, from inside 14_agentic_rag_graph_rag/).
const M = "14_agentic_rag_graph_rag/";
const RAGAS = M + "14_1_ragas_evaluation.py";
const intro = (text) => ({ type: "text", size: 13, text });
const note = (items, size = 11.5) => ({ type: "callout", style: "note", size, text: items.map((t) => "•  " + t).join("\n") });
const code = (c, size = 8.5, caption) => ({ type: "code", size, code: c, caption });
const table = (head, rows, widths, size = 11) => ({ type: "table", size, widths, head, rows, headColor: "orange", firstBold: false });
const chain = (items, extra = {}) => ({ type: "chain", size: 10.5, items, ...extra });
const loopNote = (text) => ({ type: "text", size: 11, italic: true, text });

module.exports = {
  section: "Module 14 – Agentic RAG and GraphRAG",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 14",
      title: "Agentic RAG and GraphRAG",
      subtitle: "When \"search once, then answer\" is not enough - on the shop's help centre",
      goals: [
        { icon: "FaCubes", title: "Measure RAG quality", text: "four RAGAS scores" },
        { icon: "FaDatabase", title: "Let RAG check itself", text: "the answer, or what it found" },
        { icon: "FaDiagramProject", title: "Search with better questions", text: "a fake answer, or rewordings" },
        { icon: "FaServer", title: "Connect facts", text: "a graph, or searching in hops" },
      ],
      agenda: [
        "How RAG goes wrong",
        "Plain RAG vs agentic RAG",
        "Measuring RAG with RAGAS",
        "Checking the answer (Self-RAG)",
        "Checking what was found (Corrective RAG)",
        "Better searches (HyDE, multi-query)",
        "Facts as a graph (GraphRAG)",
        "Searching in hops (multi-hop)",
      ],
    },
    {
      title: "How RAG Goes Wrong",
      demo: "Concept",
      blocks: [
        intro("RAG = find the right text, then answer from it. Each demo shows one way it goes wrong, and a fix"),
        table(["Problem", "In our shop", "Fix (demo)"], [
          ["Different words", "\"My mouse keeps disconnecting\" misses \"defects are repaired free\"", "Better searches (14_4)"],
          ["The LLM adds things", "The draft says \"no free replacement\" - the found text never says so", "Self-RAG (14_2)"],
          ["Not in our text", "\"What does a Logitech M240 cost?\"", "Corrective RAG (14_3)"],
          ["Facts are linked", "mouse -> KeyFix -> KeyFix's workshops", "GraphRAG (14_5)"],
          ["A chain of steps", "EMIs stop after the refund, which comes after the inspection", "Multi-hop (14_6)"],
        ], [1.6, 3.6, 1.6], 10.5),
        note([
          "Our data: help_centre.txt - 42 short statements from the shop's help centre",
          "Every demo runs plain RAG first, then the fix, on the same question",
        ]),
      ],
    },
    {
      title: "Plain RAG vs Agentic RAG",
      demo: "Concept",
      blocks: [
        intro("Agentic RAG = plain RAG plus an LLM that decides: search again? search elsewhere? good enough?"),
        table(["", "Plain RAG", "Agentic RAG"], [
          ["Searches", "Once", "As often as needed"],
          ["Checks", "Nothing", "What it found, or its own answer"],
          ["Text is missing", "Guesses, or says \"not found\"", "Searches again, or somewhere else"],
          ["Cost", "1 model call", "More calls - use it where it helps"],
        ], [1.6, 2.3, 2.3]),
        note(["Every technique in this module adds one decision to plain RAG"]),
      ],
    },
    { kind: "image", src: "traditional_vs_agentic_rag.png", alt: "Traditional RAG vs agentic RAG flow", demo: "Concept" },
    {
      title: "Measuring RAG with RAGAS",
      demo: "Concept",
      blocks: [
        intro("RAGAS gives a RAG answer four scores from 0 to 1. An LLM does the marking"),
        table(["Score", "Checks", "The question it answers"], [
          ["Faithfulness", "the answer", "Is every claim backed by the found text?"],
          ["Answer relevancy", "the answer", "Does it answer the question that was asked?"],
          ["Context precision", "the search", "Was what we found useful?"],
          ["Context recall", "the search", "Did we find everything the right answer needs?"],
        ], [1.6, 1.0, 3.2]),
        note([
          "A low search score: fix the search. A low answer score: fix the prompt or the model",
          "The next two slides show how the scores are counted",
        ]),
      ],
    },
    { kind: "image", src: "ragas_pipeline.png", alt: "RAGAS evaluation of a RAG pipeline", demo: RAGAS },
    { kind: "image", src: "ragas_answer_relevancy.png", alt: "How answer relevancy is computed: guess the question back, compare with the original", demo: RAGAS },
    {
      title: "Scoring Our Shop RAG",
      demo: "python 14_1_ragas_evaluation.py",
      blocks: [
        intro("The same question twice: find 1 statement, then 3 - and let RAGAS score both\nQuestion: \"What is the warranty on a mouse, and when are refunds processed?\""),
        table(["Score", "Find 1 statement", "Find 3 statements"], [
          ["Faithfulness", "1.0", "1.0"],
          ["Answer relevancy", "0.75", "0.89"],
          ["Context precision", "1.0", "1.0"],
          ["Context recall", "0.5 - the refund rule was not found", "1.0"],
        ], [1.6, 2.3, 2.3]),
        code(
`FOUND   Mice have a 6-month warranty from delivery.
ANSWER  Mice have a 6-month warranty from delivery. Refund details are not specified ...`, 8.5, "Our run: find 1 statement"),
        note(["Recall was low, so the search was the problem: finding more fixed it"]),
      ],
    },
    {
      title: "Checking the Answer: Self-RAG",
      demo: "python 14_2_self_rag.py",
      blocks: [
        intro("A stronger model (gpt-4o) checks the draft: is every claim backed by the found text?\nIf not, it says what is missing; we search for that and rewrite (at most 2 times)"),
        chain(["🔎 Search", "✍️ Draft", "✅ Check", "💬 Answer"]),
        loopNote("not backed? search for what is missing"),
        code(
`FOUND    returns in 10 days | repaired by KeyFix | 1-year warranty
DRAFT    ... due to liquid damage, it would not be eligible for a free replacement ...
CHECK    ok=False - search for: Liquid damage warranty policy
FOUND +  Physical damage, liquid damage and damage from a power surge are not covered ...
REWRITE  Liquid damage is not covered by the warranty, so we cannot replace it for free.
CHECK    ok=True`, 8.5, "Our run: \"I spilled tea on my 3-month-old keyboard. Will you replace it for free?\""),
        note(["The draft guessed right - but nothing it had found said so. Now the answer is backed"]),
      ],
    },
    {
      title: "Checking What Was Found: Corrective RAG",
      demo: "python 14_3_corrective_rag.py",
      blocks: [
        intro("Before answering, grade each found statement: does it help? If none does, search the web\nSelf-RAG (14_2) checks the answer. Corrective RAG checks what the search found"),
        chain(["🔎 Search", "⚖️ Grade each statement", "📚 Answer from the help centre"]),
        chain(["🔎 Search", "⚖️ Grade each statement", "🌐 Search the web (Tavily)"], { gapBefore: 0.08 }),
        code(
`"Is delivery free if my order is Rs. 1,200?"
   [grade] 1 of 3 statements are useful -> help centre: Yes, delivery is free.

"What does a Logitech M240 wireless mouse cost in India?"
   PLAIN RAG       The text does not provide the cost ...
   [grade] 0 of 3 statements are useful -> web search: it costs Rs. 995.`, 8.5, "Our run"),
        note(["Grading costs one model call per statement - cheap next to a wrong answer"]),
      ],
    },
    {
      title: "Better Searches: HyDE and Multi-Query",
      demo: "python 14_4_hyde_and_multi_query.py",
      blocks: [
        intro("Customers write casually; the help centre is written formally - so search can miss\nHyDE: search with a made-up answer in policy words. Multi-query: search with 3 rewordings"),
        code(
`PLAIN SEARCH  repaired by KeyFix | 6-month warranty | mouse pads cannot be returned

FAKE ANSWER   ... any defects in materials or workmanship within the warranty period will be
              repaired or replaced at no charge ...
HyDE SEARCH   Manufacturing defects are repaired or replaced free of charge during the warranty period.

REWORDINGS    "Is this repair covered under your warranty provisions at no charge?" + 2 more
MULTI-QUERY   new: Manufacturing defects are repaired or replaced free of charge ...`, 8.5, "Our run: \"My mouse keeps disconnecting. Is that something you fix for free?\""),
        note([
          "The fake answer does not have to be right - it only has to sound like the help centre",
          "Both fixes find the one statement that answers \"for free?\"",
        ]),
      ],
    },
    {
      title: "Facts as a Graph: GraphRAG",
      demo: "python 14_5_graph_rag.py",
      blocks: [
        intro("Build once: an LLM turns each statement into small facts - thing, relation, thing\nAnswer: start at the thing the question names, and follow its links two steps"),
        chain(["🖱️ mouse", "🔧 KeyFix", "📍 workshop on FC Road, Pune"]),
        chain(["🖱️ mouse", "🔧 KeyFix", "📍 workshops in Andheri, Mumbai and Nashik"], { gapBefore: 0.08 }),
        code(
`Graph built: 110 things, 99 links
PLAIN SEARCH  The text does not specify any cities for mouse repairs.
Start at: ['mouse']
  mouse -> keyfix -> workshop
  mouse -> keyfix -> workshops
GRAPH SEARCH  You can get your mouse repaired in Pune, Mumbai, and Nashik.`, 8.5, "Our run: \"In which cities can I get my mouse repaired?\""),
        note(["No statement says \"mouse\" and \"Pune\" together - only the link through KeyFix does"]),
      ],
    },
    {
      title: "Searching in Hops: Multi-Hop",
      demo: "python 14_6_multi_hop_reasoning.py",
      blocks: [
        intro("One search finds what looks like the question - and cannot tell that a fact is missing\nMulti-hop loops: search -> \"what is still missing?\" -> search for that (at most 4 hops)"),
        code(
`ONE SEARCH  ... at most, it will take 7 working days                      <- wrong

[hop 1] + the bank cancels the remaining EMIs once the refund is processed
[hop 2] + Refunds are processed within 5 to 7 working days after ... inspected
[hop 3] + Returned products are inspected ... within 2 working days of arrival

MULTI-HOP   2 days (inspection) + 7 days (refund) = 9 working days`, 8.5, "Our run: \"My EMI laptop reached your warehouse today. At most how many working days until the EMIs stop?\""),
        note(["Each hop asks for the ONE fact still missing - the chain builds itself"]),
      ],
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Agentic RAG for the Library",
      demo: "14_agentic_rag_graph_rag/14_7_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. Show plain RAG failing on the child-card fine question.", "2. Self-RAG: notice what's missing, search again.", "3. Corrective RAG: \"Not in our rules\" instead of guessing.", "4. GraphRAG: member -> book -> author -> another book -> branch."],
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
      title: "Module 14 Summary",
      subtitle: "What you built",
      built: [
        { tag: "14_1", title: "RAGAS", text: "Four scores show whether search or answer is weak" },
        { tag: "14_2, 14_3", title: "Checking", text: "Check the answer, or what was found" },
        { tag: "14_4", title: "Better searches", text: "A fake answer, or rewordings" },
        { tag: "14_5", title: "GraphRAG", text: "Follow links between facts" },
        { tag: "14_6", title: "Multi-hop", text: "Search again for what is missing" },
      ],
      takeaways: [
        "Score RAG before and after every change",
        "Self-RAG checks the answer; Corrective RAG checks what was found",
        "Search in the documents' words, not the customer's",
        "Graphs and hops connect facts across statements",
        "Every extra step costs calls: use it where it helps",
      ],
      next: "Module 15: Low-Code AI Automation with n8n",
    },
  ],
};
