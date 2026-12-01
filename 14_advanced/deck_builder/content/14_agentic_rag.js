const M = "14_agentic_rag_graph_rag/";
const RAGAS = M + "14_1_ragas_evaluation.py";

module.exports = {
  section: "Module 14 – Agentic RAG and GraphRAG",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 14",
      title: "Agentic RAG and GraphRAG",
      subtitle: "When \"search once, then answer\" is not enough: measure it, let it check itself, ask better questions, connect facts",
      goals: [
        { icon: "FaGaugeHigh", title: "Measure RAG quality", text: "RAGAS: four scores for one answer" },
        { icon: "FaRobot", title: "Let RAG check itself", text: "check the answer, or check the documents" },
        { icon: "FaLightbulb", title: "Search with better questions", text: "a fake answer, or several rewordings" },
        { icon: "FaCircleNodes", title: "Connect facts", text: "a graph of facts, and searching in hops" },
      ],
      agenda: [
        "How RAG goes wrong",
        "Plain RAG vs agentic RAG",
        "Measuring RAG with RAGAS",
        "Checking the answer (Self-RAG)",
        "Checking the documents (Corrective RAG)",
        "Better searches (HyDE, multi-query)",
        "Connecting facts (GraphRAG, multi-hop)",
      ],
    },
    {
      kind: "explainer",
      title: "How RAG Goes Wrong",
      demo: "Concept",
      split: [1, 1.6],
      what: "RAG = find the right text, then answer from it. It can go wrong in five ways. Know them before reaching for a fix.",
      whyTitle: "In one line each",
      why: [
        "The right text isn't found.",
        "The wrong text is found.",
        "The LLM adds things that aren't there.",
        "The right text is buried among others.",
        "The answer is split across pieces.",
      ],
      exampleTitle: "Examples",
      right: [
        { type: "table", size: 10, widths: [1.45, 3.3], head: ["Problem", "Example"], rows: [
          ["Missed", "The ATM limit is in the policy, but card-security text comes back"],
          ["Off-topic", "A refund question brings back shipping and warranty text"],
          ["Made up", "Text: refund in 5 days. LLM adds: \"…and you'll get an email\""],
          ["Buried", "The key clause is 7th of 10 pieces and gets ignored"],
          ["Split", "A rule and its exception land in different pieces"],
        ] },
      ],
      takeaway: "Name the problem first, then pick the fix.",
    },
    {
      kind: "explainer",
      title: "Plain RAG vs Agentic RAG",
      demo: "Concept",
      split: [1, 1.15],
      what: "Plain RAG always searches once and answers. Agentic RAG lets an LLM decide: search again? search elsewhere? is this answer good enough?",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Search" },
        { icon: "FaScaleBalanced", label: "Good enough?" },
        { icon: "FaRotateRight", label: "Try again or answer" },
      ],
      why: [
        "Hard questions need more than one search.",
        "The LLM can notice when the text doesn't fit.",
        "Costs more calls – use it where it helps.",
      ],
      exampleTitle: "Side by side",
      right: [
        { type: "table", size: 10.5, widths: [1.1, 1.65, 1.75], head: ["", "Plain RAG", "Agentic RAG"], rows: [
          ["Searches", "Once", "As many times as needed"],
          ["Steps", "Fixed", "Chosen while running"],
          ["LLM calls", "One", "Several"],
          ["Good for", "Simple Q&A", "Complex questions"],
        ] },
      ],
      takeaway: "Plain RAG follows a recipe; agentic RAG thinks about each step.",
    },
    { kind: "image", src: "traditional_vs_agentic_rag.png", alt: "Traditional RAG vs agentic RAG flow", demo: "Concept" },
    {
      kind: "explainer",
      title: "The Toolbox in This Module",
      demo: "Concept",
      split: [1, 1.3],
      what: "Six techniques, one demo each – all on the same 50 health-insurance policy statements.",
      whyTitle: "Why one dataset?",
      why: [
        "You compare techniques, not datasets.",
        "Every demo shares policy_kb.py.",
        "Reranking and hybrid search are in Module 04.",
      ],
      exampleTitle: "Technique → demo",
      right: [
        { type: "table", size: 10.5, widths: [1.6, 2.6, 0.7], head: ["Technique", "In plain words", "Demo"], rows: [
          ["RAGAS", "Score the search and the answer", "14_1"],
          ["Self-RAG", "Check the answer, rewrite it", "14_2"],
          ["Corrective RAG", "Check the text, else search the web", "14_3"],
          ["HyDE", "Search with a fake answer", "14_4"],
          ["Multi-query", "Search with several rewordings", "14_4"],
          ["GraphRAG", "Walk a graph of facts", "14_5"],
          ["Multi-hop", "Search again for what's missing", "14_6"],
        ] },
      ],
      takeaway: "Same data, six techniques – compare them fairly.",
    },

    // ---------------------------------------------------------------- RAGAS
    {
      kind: "explainer",
      title: "Measuring RAG with RAGAS",
      demo: RAGAS,
      split: [1, 1.15],
      what: "RAGAS gives a RAG answer four scores from 0 to 1. Two check the search, two check the answer. An LLM does the marking.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Search" },
        { icon: "FaFileLines", label: "Answer" },
        { icon: "FaGaugeHigh", label: "4 scores" },
      ],
      why: [
        "Numbers, not \"looks fine to me\".",
        "Try a new prompt or top-k, and compare.",
        "Shows whether the search or the answer is weak.",
      ],
      exampleTitle: "The four scores",
      right: [
        { type: "table", size: 10.5, widths: [1.6, 3.0], head: ["Score", "Question it answers"], rows: [
          ["Faithfulness", "Did the LLM make anything up?"],
          ["Answer relevancy", "Did it answer the question asked?"],
          ["Context precision", "Was what we found useful?"],
          ["Context recall", "Did we find everything needed?"],
        ] },
      ],
      terms: "Our demo on the cashless-claim question: **1.0, 0.95, 1.0, 0.67**.",
      takeaway: "Score it before and after every change.",
    },
    { kind: "image", src: "ragas_pipeline.png", alt: "RAGAS evaluation of a RAG pipeline", demo: RAGAS },
    {
      kind: "explainer",
      title: "The Four Scores, Worked Through",
      demo: RAGAS,
      split: [1, 1.2],
      what: "A made-up run to see how each score is counted. Question: \"Documents for a cashless claim, and when must I tell the insurer?\"",
      whyTitle: "How each is counted",
      why: [
        "**Faithfulness:** claims backed ÷ claims made",
        "**Relevancy:** guess the question from the answer, compare",
        "**Precision:** useful pieces ÷ pieces found",
        "**Recall:** facts found ÷ facts needed",
      ],
      exampleTitle: "The numbers",
      trace:
`Faithfulness  2/3 = 0.67  "within 12 hours" -
                           the text says 24
Relevancy     0.95         on topic
              (0.30 if it talked about
               waiting periods instead)
Precision     3/5 = 0.60  2 pieces off-topic
Recall        3/4 = 0.75  TPA's role missing`,
      takeaway: "Each score points at a different thing to fix.",
    },
    { kind: "image", src: "ragas_answer_relevancy.png", alt: "How answer relevancy is computed: guess the question back, compare with the original", demo: RAGAS },

    // ---------------------------------------------------------------- self-checking
    {
      kind: "explainer",
      title: "Checking the Answer Before Giving It",
      demo: M + "14_2_self_rag.py",
      what: "Write a draft answer, then let a stronger model check it against the text. If it goes beyond the text, rewrite it.",
      flow: [
        { icon: "FaFileLines", label: "Draft" },
        { icon: "FaScaleBalanced", label: "Check" },
        { icon: "FaPen", label: "Rewrite" },
      ],
      why: [
        "Catches answers that sound right but say too much.",
        "The checker (gpt-4o) is stronger than the writer.",
        "At most 2 rewrites, so it always ends.",
      ],
      exampleTitle: "\"3 years in – is my diabetes covered now?\"",
      trace:
`Found:   "usually covered after 2 to 4 years"
Draft:   "Yes, it will likely be covered now."
Check:   too certain - the policy says 2-4 years
Rewrite: "It may be - it depends on your
          policy's waiting period."
Check:   ok`,
      terms: "This technique is called **Self-RAG**.",
      takeaway: "Draft, check, fix – before the user sees it.",
    },
    {
      kind: "explainer",
      title: "Checking the Documents First",
      demo: M + "14_3_corrective_rag.py",
      what: "Before answering, grade what the search found. If none of it fits, search the web instead of guessing.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Search" },
        { icon: "FaFilter", label: "Grade it" },
        { icon: "FaGlobe", label: "Use it, or web" },
      ],
      why: [
        "Our 50 statements can't know today's numbers.",
        "Bad text in = bad answer out – so check it first.",
        "The web is the fallback, not the default.",
      ],
      exampleTitle: "Our run",
      right: [
        { type: "table", size: 10.5, widths: [3.0, 1.5], head: ["Question", "Answered from"], rows: [
          ["Grace period for a missed premium?", "Our policy text"],
          ["Star Health's latest claim settlement ratio?", "Web search"],
        ] },
      ],
      terms: "This is **Corrective RAG (CRAG)**. Self-RAG checks the answer; CRAG checks the documents.",
      takeaway: "Not in our documents? Look elsewhere – don't guess.",
    },

    // ---------------------------------------------------------------- better queries
    {
      kind: "explainer",
      title: "Search With a Fake Answer",
      demo: M + "14_4_hyde_and_multi_query.py",
      what: "People ask casually; policies are written formally. So ask the LLM to write a fake answer in policy style – and search with that.",
      flow: [
        { icon: "FaUser", label: "Casual question" },
        { icon: "FaPen", label: "Fake formal answer" },
        { icon: "FaMagnifyingGlass", label: "Search with it" },
      ],
      why: [
        "The fake answer uses the documents' words.",
        "It doesn't have to be correct – just sound right.",
        "Costs one extra LLM call.",
      ],
      exampleTitle: "\"Used up my cover in March – any left for June?\"",
      trace:
`Plain search:  missed it
Fake answer:   "The restoration benefit
                reinstates the sum insured
                once it is exhausted..."
Search with it: found the restoration
                benefit statement`,
      terms: "This technique is called **HyDE** (Hypothetical Document Embeddings).",
      takeaway: "Search with words that sound like the documents.",
    },
    {
      kind: "explainer",
      title: "Search With Several Rewordings",
      demo: M + "14_4_hyde_and_multi_query.py",
      what: "Ask the LLM to reword the question three ways. Search with each, then merge the results and drop duplicates.",
      flow: [
        { icon: "FaUser", label: "Question" },
        { icon: "FaClone", label: "3 rewordings" },
        { icon: "FaLayerGroup", label: "Merge results" },
      ],
      why: [
        "Different words find different documents.",
        "Costs one LLM call and a few extra searches.",
        "Not always better – compare on your data.",
      ],
      exampleTitle: "Same question, reworded",
      trace:
`"I have exhausted my coverage limit
  as of March..."
"Having used my full policy coverage
  in March..."
"I reached my maximum coverage amount
  in March..."
Result: 4 new statements - but not the
        restoration one (HyDE won here)`,
      terms: "This technique is called **multi-query retrieval**.",
      takeaway: "More wordings, more chances – but check it helps.",
    },

    // ---------------------------------------------------------------- graphs
    {
      kind: "explainer",
      title: "Facts as a Graph",
      demo: M + "14_5_graph_rag.py",
      what: "An LLM turns each statement into small facts: thing → relation → thing. To answer, pick the things the question is about and follow their links.",
      flow: [
        { icon: "FaHammer", label: "Build once" },
        { icon: "FaHandPointer", label: "Pick nodes" },
        { icon: "FaShareNodes", label: "Follow links" },
      ],
      why: [
        "Connects facts that sit in different documents.",
        "Our graph: 64 things, 46 links.",
        "On 50 short statements, plain search works too.",
      ],
      exampleTitle: "\"Port my policy – keep my waiting-period credit?\"",
      trace:
`portability --allows--> switching insurers
continuity benefits --retains-->
                       waiting-period credit
pre-existing diseases --covered after-->
                       waiting period`,
      terms: "This is **GraphRAG**. It pays off when facts are spread over many long documents.",
      takeaway: "Facts become links you can follow.",
    },
    {
      kind: "explainer",
      title: "Searching in Hops",
      demo: M + "14_6_multi_hop_reasoning.py",
      what: "Search, then ask \"what is still missing?\" and search for that. Repeat until every part of the question can be answered.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Search" },
        { icon: "FaCircleQuestion", label: "What's missing?" },
        { icon: "FaMagnifyingGlass", label: "Search again" },
      ],
      why: [
        "Long questions have several parts.",
        "One search rarely finds them all.",
        "At most 4 hops, so it always ends.",
      ],
      exampleTitle: "Cashless claim, told the insurer after 20 h",
      trace:
`Hop 1: tell the TPA within 24 h -> 20 h ok
       settlement time: not found
Missing: how long settlement takes
Hop 2: IRDAI - settle within 30 days
Answer: accepted; the TPA processes it;
        up to 30 days`,
      terms: "This is **multi-hop reasoning**.",
      takeaway: "Ask \"what's missing?\" – then search for that.",
    },
    {
      kind: "summary",
      title: "Module 14 Summary",
      subtitle: "What you built",
      built: [
        { tag: "14_1", title: "RAGAS", text: "Four scores for one RAG answer" },
        { tag: "14_2", title: "Self-RAG", text: "Check the answer, rewrite it" },
        { tag: "14_3", title: "Corrective RAG", text: "Check the documents, fall back to the web" },
        { tag: "14_4", title: "HyDE and multi-query", text: "Better searches find more" },
        { tag: "14_5", title: "GraphRAG", text: "Answer by following links between facts" },
        { tag: "14_6", title: "Multi-hop", text: "Search again for what is missing" },
      ],
      takeaways: [
        "Score RAG before and after every change",
        "Self-RAG checks the answer; CRAG checks the documents",
        "Reword the search when it doesn't match the documents",
        "Graphs and hops connect facts across documents",
        "Every extra step costs calls – use it where it helps",
      ],
      next: "Module 15: Agentic Workflows with n8n",
    },
  ],
};
