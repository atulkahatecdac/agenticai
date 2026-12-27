const M = "01_embeddings/";

module.exports = {
  section: "Session 1 – Embeddings and Semantic Search",
  slides: [
    {
      kind: "opener",
      eyebrow: "Session 1",
      title: "Embeddings and Semantic Search",
      subtitle: "Turn the meaning of a sentence into numbers – then search by meaning, not by matching words",
      goals: [
        { icon: "FaCubes", title: "Know what an embedding is", text: "a list of numbers that stands for meaning" },
        { icon: "FaRuler", title: "Measure closeness", text: "cosine similarity, dot product, distance" },
        { icon: "FaMagnifyingGlass", title: "Search by meaning", text: "and see where keyword search fails" },
        { icon: "FaScaleBalanced", title: "Pick a model", text: "free Hugging Face models, small vs bigger" },
      ],
      agenda: [
        "Why searching by words is not enough",
        "Your first embedding",
        "How close are two meanings?",
        "Semantic search over the shop FAQ",
        "A small model vs a bigger model",
        "Three ways to measure closeness",
        "A map of meaning",
        "Your exercise case study: WorldReads Library",
        "Exercise: the library FAQ",
      ],
    },
    {
      kind: "explainer",
      title: "Why Words Are Not Enough",
      demo: "Concept",
      what: "Customers rarely use the same words as your FAQ. A search that matches words misses questions that mean the same thing.",
      flow: [
        { icon: "FaComment", label: "\"Where is my parcel?\"" },
        { icon: "FaXmark", label: "No shared words" },
        { icon: "FaCircleQuestion", label: "Nothing found" },
      ],
      why: [
        "\"parcel\" vs \"order\", \"come\" vs \"arrive\".",
        "Synonyms, typos, other languages.",
        "We need to compare meanings, not letters.",
      ],
      exampleTitle: "Same meaning, different words",
      trace:
`Customer:  "Where is my parcel?"
FAQ:       "When will my order arrive?"

Words in common:   is, my ... nothing useful
Meaning in common: almost all of it`,
      takeaway: "Search by meaning, not by matching words.",
    },
    {
      kind: "explainer",
      title: "Your First Embedding",
      demo: M + "01_1_first_embedding.py",
      split: [1, 1.2],
      what: "An embedding model reads a sentence and returns a list of numbers that stands for its meaning. Ours is free, from Hugging Face, and runs on your laptop.",
      flow: [
        { icon: "FaComment", label: "A sentence" },
        { icon: "FaMicrochip", label: "Embedding model" },
        { icon: "FaListOl", label: "384 numbers" },
      ],
      why: [
        "Every sentence becomes the same length of list.",
        "Similar meanings get similar numbers.",
        "Free: no API key, ~90 MB download once.",
      ],
      exampleTitle: "The output",
      trace:
`When will my order arrive?   -> 384 numbers:
   [-0.058, -0.035, 0.027, 0.055, ...]
Where is my parcel?          -> 384 numbers:
   [0.034, -0.014, 0.044, -0.024, ...]
What payment methods ...?    -> 384 numbers:
   [0.020, 0.042, 0.021, -0.031, ...]`,
      terms: "In code: **SentenceTransformer(\"all-MiniLM-L6-v2\").encode([...])**. The list is a **vector**.",
      takeaway: "A sentence goes in, a list of numbers comes out.",
    },
    {
      kind: "explainer",
      title: "How Close Are Two Meanings?",
      demo: M + "01_2_similarity.py",
      split: [1, 1.1],
      what: "Think of each list of numbers as an arrow. Arrows that point the same way mean the same thing. Cosine similarity measures that.",
      flow: [
        { icon: "FaArrowRight", label: "Two arrows" },
        { icon: "FaRuler", label: "Compare angle" },
        { icon: "FaGaugeHigh", label: "A score" },
      ],
      whyTitle: "Reading the score",
      why: [
        "1.0 = same direction, same meaning.",
        "Near 0 = unrelated.",
        "Only the order matters: the highest wins.",
      ],
      exampleTitle: "\"Where is my parcel?\" vs three FAQ questions",
      trace:
`0.37  When will my order arrive?      <- best
0.33  How do I return a product?
0.07  What payment methods do you accept?`,
      terms: "**Cosine similarity** = dot product ÷ (length × length). In code: `np.dot(a, b) / (norm(a) * norm(b))`.",
      takeaway: "Same direction, same meaning.",
    },
    {
      kind: "explainer",
      title: "Semantic Search over the FAQ",
      demo: M + "01_3_semantic_search.py",
      split: [1, 1.2],
      what: "Embed all 48 FAQ questions once. For each customer question, embed it and pick the FAQ questions with the highest similarity.",
      flow: [
        { icon: "FaDatabase", label: "Embed FAQ once" },
        { icon: "FaComment", label: "Embed question" },
        { icon: "FaRankingStar", label: "Rank by score" },
      ],
      why: [
        "Keyword search counted shared words – and picked a card question.",
        "Semantic search found three delivery questions.",
        "The answer comes straight from the FAQ.",
      ],
      exampleTitle: "\"My parcel hasn't come yet - where is it?\"",
      trace:
`--- 1. Keyword search ---
  3 shared word(s)  Is it safe to save my card?
  2 shared word(s)  Why is my coupon not working?

--- 2. Semantic search ---
  0.55  My package shows delivered but ...
  0.48  How can I track my package?
  0.47  When will my order arrive?

Answer: Check with neighbours and building
        security, then report it in My Orders
        within 48 hours.`,
      terms: "This is **semantic search**: search by meaning.",
      takeaway: "Embed once, compare every question with all of them.",
    },
    {
      kind: "explainer",
      title: "A Small Model vs a Bigger Model",
      demo: M + "01_4_small_vs_bigger_model.py",
      split: [1, 1.2],
      what: "Both are free Hugging Face models that run on your laptop. The bigger one has more numbers per sentence – slower, but it sometimes gets the meaning right where the small one doesn't.",
      whyTitle: "How to choose",
      why: [
        "Small: ~90 MB, very fast, good enough for most FAQs.",
        "Bigger: ~420 MB, about 5× slower, a little smarter.",
        "Never mix them – the vectors don't fit together.",
      ],
      exampleTitle: "Same questions, both models",
      trace:
`all-MiniLM-L6-v2   384 numbers, 0.16 s for 51 sentences
all-mpnet-base-v2  768 numbers, 0.76 s for 51 sentences

"My parcel hasn't come yet - where is it?"
  small:  My package shows delivered but ...
  bigger: My package shows delivered but ...
"The keyboard I got has a stuck key"
  small:  How do I reset my password?    <- wrong
  bigger: I received a damaged product`,
      terms: "Both via **sentence-transformers**. Paid API models (e.g. OpenAI's) work the same way.",
      takeaway: "Pick one model and use it for everything.",
    },
    {
      kind: "explainer",
      title: "Popular Embedding Models",
      demo: "Concept",
      split: [1, 1.5],
      what: "Free models run on your machine; API models are paid per token. More numbers can hold more detail – at the cost of storage and speed.",
      whyTitle: "One rule",
      why: [
        "The same model must embed your records and your questions.",
        "Change the model → embed everything again.",
      ],
      exampleTitle: "Common choices",
      right: [
        { type: "table", size: 10, widths: [2.1, 1.7, 0.9], head: ["Model", "From", "Numbers"], rows: [
          ["all-MiniLM-L6-v2 (we use it)", "Hugging Face, free", "384"],
          ["all-mpnet-base-v2", "Hugging Face, free", "768"],
          ["bge-small-en-v1.5", "Hugging Face, free", "384"],
          ["nomic-embed-text", "Ollama, free", "768"],
          ["text-embedding-3-small", "OpenAI API, paid", "1536"],
          ["text-embedding-3-large", "OpenAI API, paid", "3072"],
        ] },
      ],
      takeaway: "Bigger is not always better – test on your data.",
    },
    {
      kind: "explainer",
      title: "Three Ways to Measure Closeness",
      demo: M + "01_5_similarity_metrics.py",
      split: [1, 1.3],
      what: "Cosine looks at direction, dot product also at length, distance at the gap between the points. For vectors of length 1 all three agree.",
      whyTitle: "Which one?",
      why: [
        "Cosine: the usual choice for text.",
        "Dot product: same as cosine for length-1 vectors.",
        "Distance: lower is closer – read it the other way round.",
      ],
      exampleTitle: "\"Can I send back the mouse I bought?\"",
      trace:
`Candidate                     cosine    dot  distance
How do I return a product?     0.438  0.438     1.060
Do products come with a ...    0.250  0.250     1.225
How do I reset my password?    0.260  0.260     1.216

Length of each vector: 1.000
  -> cosine and dot product are equal`,
      terms: "**Distance** here is Euclidean (L2). Vector databases let you choose the metric.",
      takeaway: "Same order, three scales – pick one and stick to it.",
    },
    {
      kind: "explainer",
      title: "A Map of Meaning",
      demo: M + "01_6_embedding_map.py",
      split: [1, 1.5],
      what: "384 numbers can't be drawn. PCA squeezes each question down to 2 numbers, so we can plot it – and see topics cluster.",
      why: [
        "Each dot is one FAQ question.",
        "Same colour = same category.",
        "Nearby dots ask similar things.",
      ],
      exampleTitle: null,
      right: [{ type: "image", src: "faq_map.png", h: 2.75, alt: "The 48 FAQ questions plotted in 2D, coloured by category" }],
      terms: "**PCA** keeps the two directions with the most spread.",
      takeaway: "Similar meanings sit together.",
    },
    {
      kind: "explainer",
      title: "Your Exercise Case Study: WorldReads Library",
      demo: "data/README_library.md   (read it before the first exercise)",
      split: [1, 1.1],
      what: "The demos use the shop. Every exercise uses a public library instead, so you practise on a problem you haven't seen solved: WorldReads Library, with branches in London, New York and Tokyo (money in US dollars).",
      whyTitle: "Your job",
      why: [
        "Members ask the same questions every day – renewals, fines, opening hours.",
        "They rarely use the rule book's words.",
        "Build an AI help desk that finds the answer by meaning and answers only from the library's documents.",
        "Each session's exercise adds one piece.",
      ],
      exampleTitle: "The data (in data/)",
      trace:
`library_faq.csv     16 questions, 6 categories
library_rules.txt   the rule book

Rules you will use most:
  loan 14 days, renew twice
  late: $0.50 a day, at most $20
  children pay no fines
  waivers above $10: chief librarian
  open Tue-Sun 9 am-8 pm`,
      takeaway: "One library, ten exercises – by session 10 you have built its whole help desk.",
    },
    {
      title: "The Library Help Desk, Session by Session",
      subtitle: "Each session's exercise adds one piece",
      demo: "data/README_library.md",
      blocks: [
        { type: "table", size: 10.5, widths: [0.9, 3.0, 4.1], head: ["Session", "You add", "For example"], rows: [
          ["1", "Search by meaning", "\"How long can I keep a novel?\" finds the loan answer"],
          ["2", "A vector database", "The FAQ in Chroma, filtered by category"],
          ["3", "Answers from the rules (RAG)", "\"I don't know\" when the rules are silent"],
          ["4", "Better retrieval", "Hybrid search, re-ranking, a small agent"],
          ["5", "LangChain and LlamaIndex", "The same assistant, two frameworks"],
          ["6", "Pictures and voice", "Read a loan receipt from an image, speak the fine"],
          ["7", "A real app", "FastAPI + Streamlit in Docker"],
          ["8", "Security", "Keep the librarian override code secret"],
          ["9", "Evaluation", "8 test questions and an LLM judge"],
          ["10", "Fine-tuning", "Replies in the library's own style"],
        ] },
      ],
    },
    {
      kind: "explainer",
      title: "Exercise: Search the Library FAQ",
      demo: M + "01_7_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this session on the WorldReads Library: search its 16 FAQ questions by meaning.",
      whyTitle: "Your problems",
      why: [
        "1. Embed the 16 library FAQ questions.",
        "2. Answer three member questions by meaning.",
        "3. Print the top 3 scores – which match is weakest?",
        "4. Does the bigger model pick the same answers?",
      ],
      exampleTitle: "To get started",
      trace:
`data/library_faq.csv    16 questions, e.g.
  "How long can I keep a book?"
  -> "A book is lent for 14 days."

Try:
  "How long can I keep a novel?"
  "I lost a book, what do I pay?"
  "Are you open on Mondays?"`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Session 1 Summary",
      subtitle: "What you built",
      built: [
        { tag: "embed", title: "Your first embeddings", text: "Sentences in, 384 numbers out – free, on your laptop" },
        { tag: "cosine", title: "Similarity by hand", text: "Cosine similarity with numpy" },
        { tag: "search", title: "Semantic search", text: "48 FAQ questions, ranked by meaning" },
        { tag: "models", title: "Small vs bigger model", text: "MiniLM and MPNet, both free" },
        { tag: "map", title: "A map of the FAQ", text: "PCA down to 2D, topics cluster" },
      ],
      takeaways: [
        "An embedding is meaning as a list of numbers",
        "Close vectors = similar meaning",
        "Embed records once, embed each question as it comes",
        "Use the same model for both",
        "Keyword search misses synonyms; meaning doesn't",
      ],
      next: "Session 2: Working with Vector Databases",
    },
  ],
};

// Big, dark text for the projector (see big_text.js). Delete this line to go back to the normal size.
module.exports = require("../big_text").bigText(module.exports);
