const M = "14_agentic_rag_graph_rag/";
const RAGAS = M + "14_1_ragas_evaluation.py";

module.exports = {
  section: "Module 14 – Agentic RAG and GraphRAG",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 14",
      title: "Agentic RAG and GraphRAG",
      subtitle: "When retrieve-then-answer is not enough: measure it, let it check itself, ask better questions, connect facts",
      goals: [
        { icon: "FaGaugeHigh", title: "Measure RAG quality", text: "RAGAS: four scores for one answer" },
        { icon: "FaRobot", title: "Let RAG check itself", text: "Self-RAG checks the answer; CRAG checks the documents" },
        { icon: "FaLightbulb", title: "Search with better queries", text: "HyDE and multi-query" },
        { icon: "FaCircleNodes", title: "Connect facts", text: "GraphRAG and multi-hop" },
      ],
      agenda: [
        "How RAG fails",
        "Traditional vs agentic RAG",
        "Evaluating RAG with RAGAS",
        "Self-RAG and corrective RAG",
        "HyDE and multi-query",
        "GraphRAG and multi-hop reasoning",
      ],
    },
    {
      title: "How RAG Fails",
      subtitle: "Five failure modes to recognise before reaching for a fix",
      demo: "Concept",
      blocks: [
        { type: "table", size: 9.5, widths: [1.45, 2.3, 2.35, 2.4], head: ["Failure", "What happens", "Common causes", "Example"], rows: [
          ["Missed retrieval", "The answer is in the knowledge base but isn't retrieved", "Poor query wording, weak embeddings, top-k too small", "Policy has the ATM withdrawal limit; unrelated card-security chunks come back"],
          ["Irrelevant context", "Retrieved chunks aren't relevant enough", "Low retrieval precision, too much top-k, no reranking", "Refund question; shipping and warranty chunks retrieved"],
          ["Hallucination", "The LLM states facts the context doesn't support", "Missing information, model assumptions, overconfidence", "Context: refunds in 5 business days. LLM: \"…and you'll receive an email confirmation\""],
          ["Lost in the middle", "The right chunk is retrieved but buried among others", "Too much context, poor ordering", "The key clause sits at position 7 of 10 and is ignored"],
          ["Fragmentation", "The answer is split across chunks", "Naive fixed-size chunking, no overlap", "A rule and its exception land in different chunks"],
        ] },
      ],
    },
    {
      title: "The Advanced-RAG Toolbox",
      subtitle: "Six techniques, one demo each – all on the same 50 insurance policy statements",
      demo: "Concept",
      blocks: [
        { type: "tiles", cols: 4, size: 10, items: [
          { icon: "FaGaugeHigh", title: "RAGAS", text: "Score retrieval and answer quality  (14_1)" },
          { icon: "FaRotateRight", title: "Self-RAG", text: "Check the answer, rewrite if needed  (14_2)" },
          { icon: "FaGlobe", title: "Corrective RAG", text: "Check the documents, else search the web  (14_3)" },
          { icon: "FaLightbulb", title: "HyDE", text: "Search with a hypothetical answer  (14_4)" },
          { icon: "FaClone", title: "Multi-query", text: "Search with several rephrasings  (14_4)" },
          { icon: "FaCircleNodes", title: "GraphRAG", text: "Facts as a graph you can walk  (14_5)" },
          { icon: "FaStairs", title: "Multi-hop", text: "Search again for what is missing  (14_6)" },
          { icon: "FaRankingStar", title: "Reranking, hybrid", text: "Covered in Module 04" },
        ] },
      ],
    },
    {
      title: "Traditional RAG vs Agentic RAG",
      subtitle: "A fixed pipeline vs an agent that plans its retrieval",
      demo: "Concept",
      blocks: [
        { type: "compare", size: 11.5, cols: [
          { title: "Traditional RAG", color: "slate", items: ["Fixed retrieval pipeline", "Retrieves once", "One LLM call", "No planning; follows a predefined sequence", "Simple architecture", "Best for straightforward Q&A"] },
          { title: "Agentic RAG", color: "teal", items: ["Intelligent, dynamic workflow", "Retrieves as many times as needed", "Several reasoning steps", "Plans, then chooses the best path", "Multi-step agent architecture", "Best for complex problem solving"] },
        ] },
      ],
    },
    { kind: "image", src: "traditional_vs_agentic_rag.png", alt: "Traditional RAG vs agentic RAG flow", demo: "Concept" },

    // ---------------------------------------------------------------- RAGAS
    {
      title: "Evaluating RAG with RAGAS",
      subtitle: "Retrieval-Augmented Generation Assessment – scores retrieval and generation, not just the final answer",
      demo: RAGAS,
      blocks: [
        { type: "cards", size: 10.5, items: [
          { icon: "FaBullseye", title: "Faithfulness", tag: "Accuracy", lines: ["Did the LLM make things up?", "Every claim must be backed by the context"] },
          { icon: "FaComments", title: "Answer relevancy", tag: "Relevance", lines: ["Did the LLM answer the question that was asked?"] },
          { icon: "FaFilter", title: "Context precision", tag: "Usefulness", lines: ["Was most of what we retrieved actually useful?"] },
          { icon: "FaListCheck", title: "Context recall", tag: "Completeness", lines: ["Did we retrieve everything the answer needed?"] },
        ] },
        { type: "text", size: 11, color: "slate", text: "An LLM judge produces numbers, so a different retriever, prompt or top-k can be compared objectively – not by eye." },
      ],
    },
    { kind: "image", src: "ragas_pipeline.png", alt: "RAGAS evaluation of a RAG pipeline", demo: RAGAS },
    {
      title: "RAGAS Metrics, Worked Through",
      subtitle: "\"Documents for a cashless health claim, and when must hospitalisation be intimated?\" – scored four ways",
      demo: RAGAS,
      blocks: [
        { type: "cards", size: 10, items: [
          { icon: "FaBullseye", title: "Faithfulness 0.67", lines: ["The answer makes 3 claims; the context backs 2", "\"Intimate within **12** hours\" – the context says 24", "**Score = 2 / 3**"] },
          { icon: "FaComments", title: "Relevancy 0.95 vs 0.30", lines: ["Questions are guessed back from the answer and compared with the original", "On-topic answer → 0.95", "Answer about waiting periods → 0.30"] },
          { icon: "FaFilter", title: "Precision 0.60", lines: ["5 chunks retrieved: 3 useful, 2 not (grace period, waiting period)", "**Score = 3 / 5**"] },
          { icon: "FaListCheck", title: "Recall 0.75", lines: ["4 facts needed; the TPA's role in settlement was never retrieved", "**Score = 3 / 4**"] },
        ] },
      ],
    },
    { kind: "image", src: "ragas_answer_relevancy.png", alt: "How answer relevancy is computed: guess the question back, compare with the original", demo: RAGAS },

    // ---------------------------------------------------------------- self-checking
    {
      title: "Self-RAG: Check the Answer Before Giving It",
      subtitle: "Retrieve → draft → check the draft → rewrite if needed → answer",
      demo: M + "14_2_self_rag.py",
      blocks: [
        { type: "flow", loop: "check fails → rewrite (at most 2 times)", items: [
          { icon: "FaMagnifyingGlass", label: "Retrieve", caption: "3 policy statements" },
          { icon: "FaFileLines", label: "Draft", caption: "\"Your diabetes will likely be covered now\"" },
          { icon: "FaScaleBalanced", label: "Check (gpt-4o)", caption: "Too certain – the policy says 2 to 4 years", color: "coral" },
          { icon: "FaPen", label: "Rewrite", caption: "\"It may be covered – it depends on your policy's waiting period\"", color: "teal" },
        ] },
        { type: "text", size: 11.5, color: "slate", text: "Question: \"I've had my policy for 3 years. Will my pre-existing diabetes be covered now?\" The context says \"usually after 2 to 4 years\", so a confident yes goes beyond the documents." },
      ],
    },
    {
      title: "Corrective RAG (CRAG)",
      subtitle: "When local knowledge fails, fall back to the web instead of guessing",
      demo: M + "14_3_corrective_rag.py",
      blocks: [
        { type: "cols", ratio: [1.15, 1], cols: [
          [{ type: "tree", boxW: 2.0, labels: ["", "", "relevant?", ""], rows: [["Question"], ["Retrieve from the vector DB"], [{ label: "Grade the chunks", fill: "coral" }], [{ label: "Good → use them", fill: "teal" }, { label: "Poor → web search", fill: "navy" }], ["Generate the answer"]] }],
          [
            { type: "table", size: 10.5, widths: [2.6, 1.6], head: ["Question (demo run)", "Source"], rows: [
              ["Grace period for a missed premium?", "Knowledge base"],
              ["Star Health's latest claim settlement ratio?", "Web search"],
            ] },
            { type: "callout", eyebrow: "Self-RAG vs CRAG", text: "Self-RAG checks the ANSWER. CRAG checks the retrieved DOCUMENTS and can switch to another source." },
          ],
        ] },
      ],
    },
    // ---------------------------------------------------------------- better queries
    {
      title: "HyDE: Search With a Hypothetical Answer",
      subtitle: "A casual question and formal policy text use different words – so search with a fake answer instead",
      demo: M + "14_4_hyde_and_multi_query.py",
      blocks: [
        { type: "flow", items: [
          { icon: "FaUser", label: "Question", caption: "\"I used up my whole cover in March. Any money left for a new illness in June?\"" },
          { icon: "FaPen", label: "LLM writes a fake answer", caption: "In policy-document style", color: "coral" },
          { icon: "FaMagnifyingGlass", label: "Search with it", caption: "Document-to-document matching" },
          { icon: "FaCircleCheck", label: "Found", caption: "\"Restoration benefit reinstates the sum insured…\"", color: "teal" },
        ] },
        { type: "callout", eyebrow: "Demo run", text: "The plain search missed the restoration-benefit statement; the HyDE search found it. The fake answer doesn't have to be correct – it only has to sound like the documents." },
      ],
    },
    {
      title: "Multi-Query Retrieval",
      subtitle: "Ask the LLM for several rephrasings, search with each, merge the results",
      demo: M + "14_4_hyde_and_multi_query.py",
      split: [1.1, 1],
      left: [
        { type: "chain", size: 10, items: ["Question", "LLM rephrases ×3", "Search each", "Merge, remove duplicates"], highlight: [1, 3] },
        { type: "text", text: "**\"I used up my whole cover in March…\"** becomes, e.g.:", size: 11.5 },
        { type: "bullets", size: 11, items: [
          "I have exhausted my coverage limit as of March…",
          "Having used my full policy coverage in March…",
          "I reached my maximum coverage amount in March…",
        ] },
      ],
      right: [
        { type: "compare", size: 10.5, cols: [
          { title: "Gain", color: "teal", items: ["More candidates – different wordings find different documents"] },
          { title: "Cost", color: "coral", items: ["An extra LLM call", "Several searches", "Duplicates to remove"] },
        ] },
        { type: "text", size: 10.5, color: "slate", text: "In our run it found 4 new statements, but not the restoration one – HyDE did better on this question. Try both on your own data." },
      ],
    },

    // ---------------------------------------------------------------- graphs
    {
      title: "GraphRAG: Facts as a Graph",
      subtitle: "An LLM turns each document into (subject, relation, object) facts – then we answer by walking the graph",
      demo: M + "14_5_graph_rag.py",
      split: [1, 1.15],
      left: [
        { type: "steps", size: 10.5, titleSize: 11, items: [
          { title: "1. Build (once)", text: "The LLM extracts 2–3 facts from each health-insurance statement → 64 entities, 46 relationships" },
          { title: "2. Pick nodes", text: "The LLM picks the graph entities the question is about" },
          { title: "3. Walk one step", text: "Collect every fact connected to those entities, then answer from them" },
        ] },
      ],
      right: [
        { type: "text", text: "**\"Do I keep my waiting-period credit if I port my policy?\"**", size: 11.5 },
        { type: "code", caption: "What the graph returned (demo run)", code:
`portability --[allows]--> switching insurers
continuity benefits --[retains]--> waiting-period credit
pre-existing diseases --[covered after]--> waiting period` },
        { type: "text", size: 10.5, color: "slate", text: "On 50 short statements, plain vector search answers this too. Graphs pay off when the facts are spread across many long documents." },
      ],
    },
    {
      title: "Multi-Hop Reasoning",
      subtitle: "Search, ask \"what is still missing?\", search for that – until every part can be answered",
      demo: M + "14_6_multi_hop_reasoning.py",
      blocks: [
        { type: "callout", eyebrow: "Question", text: "\"Emergency admission at a network hospital; I told my insurer after 20 hours. Will my cashless claim be accepted, who processes it, and how long will settlement take?\"" },
        { type: "flow", items: [
          { icon: "FaMagnifyingGlass", label: "Hop 1", caption: "Cashless: tell the TPA within 24 h → 20 h is fine" },
          { icon: "FaCircleQuestion", label: "Missing?", caption: "How long settlement takes", color: "coral" },
          { icon: "FaMagnifyingGlass", label: "Hop 2", caption: "IRDAI: settle within 30 days of documents" },
          { icon: "FaCircleCheck", label: "Answer", caption: "Accepted; TPA; up to 30 days", color: "teal" },
        ] },
        { type: "text", size: 11.5, color: "slate", text: "One search answered two of the three parts and said the settlement time was \"not specified\". The second hop found it." },
      ],
    },
    {
      kind: "summary",
      title: "Module 14 Summary",
      subtitle: "What you built",
      built: [
        { tag: "14_1", title: "RAGAS", text: "Four scores for one RAG answer" },
        { tag: "14_2", title: "Self-RAG", text: "Check the answer, rewrite it" },
        { tag: "14_3", title: "Corrective RAG", text: "Check the documents, fall back to the web" },
        { tag: "14_4", title: "HyDE and multi-query", text: "Better queries find more" },
        { tag: "14_5", title: "GraphRAG", text: "Answer by walking a graph of facts" },
        { tag: "14_6", title: "Multi-hop", text: "Search again for what is missing" },
      ],
      takeaways: [
        "Measure with RAGAS before and after every change",
        "Self-RAG checks the answer; CRAG checks the documents",
        "Rewrite the query when its words don't match the documents",
        "Graphs and multi-hop connect facts across documents",
        "Every extra step costs calls and time – use it where it helps",
      ],
      next: "Module 15: Agentic Workflows with n8n",
    },
  ],
};
