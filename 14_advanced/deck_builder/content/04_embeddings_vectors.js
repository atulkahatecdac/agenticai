const M = "04_rag/";

module.exports = {
  section: "Module 04 – Embeddings and Vector Databases",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 04",
      title: "Embeddings, Vector Databases and Semantic Search",
      subtitle: "Turn meaning into numbers, store them, and find the closest matches fast – the retrieval half of RAG",
      goals: [
        { icon: "FaBook", title: "Know why RAG needs retrieval", text: "and what happens between question and answer" },
        { icon: "FaCubes", title: "Work with embeddings", text: "models, dimensions and similarity metrics" },
        { icon: "FaDatabase", title: "Use ChromaDB and FAISS", text: "CRUD, metadata filters, index types, speed" },
        { icon: "FaShuffle", title: "Retrieve better", text: "chunking, reranking, hybrid search, UMAP views" },
      ],
      agenda: [
        "Why RAG, and how retrieval works",
        "Embeddings and embedding models",
        "ChromaDB: storage, similarity, CRUD and filters",
        "Vector databases compared; FAISS and its indexes",
        "Similarity metrics",
        "Chunking strategies",
        "Two-stage retrieval and reranking",
        "Hybrid search: weighted average and RRF",
        "Visualising embeddings with UMAP",
      ],
    },
    {
      kind: "explainer",
      title: "Why Do We Need RAG?",
      demo: "Concept",
      what: "An LLM knows general facts, but not your company's own data. RAG looks up your data first and puts it in the prompt.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Retrieve" },
        { icon: "FaPlus", label: "Add to prompt" },
        { icon: "FaComment", label: "Generate" },
      ],
      why: [
        "The LLM has never seen your rate card or policies.",
        "Without them it guesses – confidently.",
        "With them it answers from facts, and can cite them.",
      ],
      exampleTitle: "\"Renew comprehensive cover for my 2018 car?\"",
      trace:
`LLM alone:
  eligibility  - knows the general rules
  premium      - never saw YOUR rate card,
                 so it guesses

LLM + RAG:
  retrieved    - rate card, claim loading,
                 no-claim-bonus table
  answer       - real numbers, with a source`,
      terms: "RAG = **R**etrieve, **A**ugment the prompt, **G**enerate.",
      takeaway: "Look it up first, then answer.",
    },
    // ------------------------------------------- Embeddings -> ChromaDB, one e-commerce FAQ example
    // Numbers on these four slides are real: ChromaDB 1.1.1 defaults (all-MiniLM-L6-v2, HNSW, squared L2).
    {
      kind: "explainer",
      title: "What Is a Vector Embedding?",
      demo: M + "04_1_chromadb_faq_store.py",
      split: [1, 1.1],
      what: "An embedding model turns a sentence into a list of numbers that captures its meaning. Sentences that mean the same end up close together.",
      flow: [
        { icon: "FaComment", label: "A sentence" },
        { icon: "FaMicrochip", label: "Embedding model" },
        { icon: "FaListOl", label: "384 numbers" },
      ],
      why: [
        "Search by meaning, not by matching words.",
        "\"Where is my parcel?\" finds \"When will my order arrive?\"",
        "Our model: all-MiniLM-L6-v2, ChromaDB's default.",
      ],
      exampleTitle: "A shop's help-desk FAQ",
      trace:
`"When will my order arrive?"
   -> [-0.06, -0.04, 0.03, ...]   shipping
"What payment methods do you accept?"
   -> [ 0.02,  0.04, 0.02, ...]   payments
"How do I return a product?"
   -> [-0.00,  0.00, 0.02, ...]   returns

(first 3 of 384 numbers each)`,
      takeaway: "Similar meaning → nearby numbers.",
    },
    {
      kind: "explainer",
      title: "Storing the FAQ in ChromaDB",
      demo: M + "04_1_chromadb_faq_store.py",
      split: [1, 1.15],
      what: "Each record holds an id, the question (which gets embedded) and extra details such as the answer and its category.",
      flow: [
        { icon: "FaPlus", label: "add()" },
        { icon: "FaWandMagicSparkles", label: "Embedded for you" },
        { icon: "FaDiagramProject", label: "Indexed" },
      ],
      why: [
        "Only the question is embedded – that's what we search.",
        "The answer rides along as metadata.",
        "Each vector joins a fast search graph (HNSW).",
      ],
      exampleTitle: "The code",
      code:
`faq = client.create_collection("faq")
faq.add(
    ids=["1", "2", "3"],
    documents=["When will my order arrive?", ...],
    metadatas=[{"answer": "Orders arrive in 3-5 ...",
                "category": "shipping"}, ...],
)`,
      terms: "**document** = the text that is embedded; **metadata** = stored as is.",
      takeaway: "Embed the question; keep the answer alongside.",
    },
    // Added by hand in PowerPoint (2026-11); ported here so a rebuild keeps it.
    { kind: "image", title: "Hierarchical Navigable Small World (HNSW)", src: "hnsw_overview.png", box: { x: 0.05, y: 0.77, w: 9.9, h: 4.82 }, alt: "HNSW: a layered graph of neighbours for fast nearest-neighbour search" },
    {
      kind: "explainer",
      title: "When a Customer Asks a Question",
      demo: M + "04_2_chromadb_faq_query.py",
      split: [1, 1.15],
      what: "The question goes through the same embedding model. Chroma returns the closest stored question – and its answer.",
      flow: [
        { icon: "FaMicrochip", label: "Embed it" },
        { icon: "FaMagnifyingGlass", label: "Find nearest" },
        { icon: "FaReply", label: "Return answer" },
      ],
      why: [
        "No words in common – still the right match.",
        "Reply with the stored answer as is,",
        "or hand it to an LLM to phrase a reply.",
      ],
      exampleTitle: "\"My parcel hasn't come yet – where is it?\"",
      trace:
`Distance (lower = closer)
1.07  When will my order arrive?   <- best
1.25  Can I change my delivery address?
1.34  How do I return a product?
1.92  What payment methods do you accept?

Answer: "Orders arrive in 3-5 business days."`,
      terms: "In code: **faq.query(query_texts=[...], n_results=1)**. Default distance: squared L2.",
      takeaway: "Same model for questions and records, then nearest wins.",
    },
    {
      kind: "explainer",
      title: "How ChromaDB Finds It Fast",
      demo: M + "04_2_chromadb_faq_query.py",
      what: "Comparing a question with millions of records would be slow. Instead, Chroma hops through a graph of neighbours towards the closest one.",
      flow: [
        { icon: "FaPlaneDeparture", label: "Long jumps" },
        { icon: "FaPersonWalking", label: "Short steps" },
        { icon: "FaBullseye", label: "Closest" },
      ],
      whyTitle: "How it works",
      why: [
        "While adding: link each vector to ~16 neighbours, in layers.",
        "Search: start at the sparse top layer, hop closer.",
        "Drop a layer, repeat, return the closest.",
      ],
      exampleTitle: "Approximate, on purpose",
      trace:
`Exact search:   compare with every record
                slow at millions
Graph search:   visit a few hundred
                fast at millions,
                almost always the true best`,
      terms: "This index is **HNSW** (Hierarchical Navigable Small World).",
      takeaway: "Hop through neighbours instead of checking everything.",
    },
    {
      kind: "explainer",
      title: "Popular Embedding Models",
      demo: M + "04_3_chromadb_ollama_embeddings.py – MiniLM (384) vs nomic-embed-text (768)",
      split: [1, 1.5],
      what: "More numbers per sentence can capture more nuance – at the cost of storage and speed.",
      whyTitle: "One rule",
      why: [
        "Use the same model for your records and your questions.",
        "Vectors from different models can't be compared.",
        "04_3 shows the error you get if you mix them.",
      ],
      exampleTitle: "Common choices",
      right: [
        { type: "table", size: 10, widths: [2.1, 1.4, 1.0], head: ["Model", "From", "Numbers"], rows: [
          ["text-embedding-3-small", "OpenAI", "1536"],
          ["text-embedding-3-large", "OpenAI", "3072"],
          ["all-MiniLM-L6-v2", "Hugging Face", "384"],
          ["all-mpnet-base-v2", "Hugging Face", "768"],
          ["bge-base-en-v1.5", "BAAI", "768"],
          ["nomic-embed-text", "Ollama (local)", "768"],
        ] },
      ],
      takeaway: "Pick one model – and use it for everything.",
    },
    {
      kind: "explainer",
      title: "Adding, Changing and Filtering",
      demo: M + "04_4_chromadb_crud.py",
      split: [1, 1.2],
      what: "The full FAQ: 48 questions. Records can be read, updated and deleted – and searches can be narrowed by category.",
      whyTitle: "Why filter?",
      why: [
        "\"How long does it take?\" is unclear on its own.",
        "On the Returns page, we already know the topic.",
        "No filter → shipping. Filter returns → refunds.",
      ],
      exampleTitle: "The code",
      code:
`faq.add(ids=ids, documents=questions, metadatas=metas)

faq.get(ids=["9"])                           # read
faq.get(where={"category": "payments"})
faq.update(ids=["9"], metadatas=[new_meta])  # update
faq.delete(ids=["47"])                       # delete

faq.query(query_texts=["How long does it take?"],
          n_results=3,
          where={"category": "returns"})     # filter
# -> "When will I get my refund?"`,
      terms: "**where** filters on metadata; **where_document** filters on the text.",
      takeaway: "Search by meaning, narrow by metadata.",
    },
    {
      kind: "explainer",
      title: "Vector Databases Compared",
      demo: "Concept",
      split: [1, 1.55],
      what: "They all do the same job – store vectors and find the nearest ones fast. They differ in how they're packaged.",
      whyTitle: "Pick by asking",
      why: [
        "Learning or prototyping? **ChromaDB**.",
        "Huge scale or a GPU? **FAISS**.",
        "No servers to run? **Pinecone**.",
      ],
      exampleTitle: "Six popular ones",
      right: [
        { type: "table", size: 10, widths: [1.1, 1.5, 2.6], head: ["Store", "What it is", "Known for"], rows: [
          ["ChromaDB", "Local database", "Easiest start; text + metadata + vectors"],
          ["FAISS", "Search library", "Many index types, GPU, billions of vectors"],
          ["Qdrant", "Open source + cloud", "Fast metadata filters"],
          ["Weaviate", "Open source + cloud", "Built-in hybrid search"],
          ["Milvus", "Open source + cloud", "Very large scale"],
          ["Pinecone", "Managed cloud", "No infrastructure, paid"],
        ] },
      ],
      takeaway: "Same job, different packaging – start simple.",
    },
    {
      kind: "explainer",
      title: "ChromaDB or FAISS?",
      demo: M + "04_5_faiss_search.py",
      split: [1, 1.15],
      what: "ChromaDB is a database: it embeds and stores text for you. FAISS is a search engine for vectors only – you do the rest.",
      flow: [
        { icon: "FaDatabase", label: "ChromaDB: all-in-one" },
        { icon: "FaGears", label: "FAISS: vectors only" },
      ],
      why: [
        "FAISS returns row numbers – you look up the text.",
        "FAISS offers exact search, GPUs, compression.",
        "Start with ChromaDB; move when you need more.",
      ],
      exampleTitle: "04_5_faiss_search.py (condensed)",
      code:
`embeddings = model.encode(questions)   # you embed
index = faiss.IndexFlatL2(384)         # exact search
index.add(embeddings)

distances, rows = index.search(model.encode([query]), 3)
for r in rows[0]:
    print(FAQ[r]["answer"])            # you look it up`,
      takeaway: "Database vs toolkit – most projects start with the database.",
    },
    {
      kind: "explainer",
      title: "Choosing a FAISS Index",
      demo: M + "04_5_faiss_search.py",
      split: [1, 1.6],
      what: "FAISS lets you trade a little accuracy for speed and memory. ChromaDB makes this choice for you: HNSW.",
      whyTitle: "Rule of thumb",
      why: [
        "Small data: **Flat** (exact).",
        "Millions: **IVF** or **HNSW**.",
        "More than fits in RAM: **IVF + PQ**.",
      ],
      exampleTitle: "Four index types",
      right: [
        { type: "table", size: 10, widths: [0.95, 2.45, 1.4], head: ["Index", "How it searches", "Use when"], rows: [
          ["Flat", "Compares with every vector – exact", "Up to ~100K"],
          ["IVF", "Groups vectors, searches the nearest groups", "Millions"],
          ["IVF + PQ", "IVF plus compressed vectors", "Doesn't fit in RAM"],
          ["HNSW", "Hops through neighbours – like Chroma", "Fast, no training"],
        ] },
      ],
      terms: "04_5: Flat and HNSW give the same top 3 – and the same distances as ChromaDB.",
      takeaway: "Exact when small; approximate when big.",
    },
    {
      kind: "explainer",
      title: "Measuring \"Close\"",
      demo: M + "04_6_similarity_metrics.py",
      split: [1, 1.15],
      what: "Three common ways to score how close two vectors are. Watch the direction: for some, bigger is better; for one, smaller is.",
      flow: [
        { icon: "FaCompassDrafting", label: "Cosine" },
        { icon: "FaRulerHorizontal", label: "L2 distance" },
        { icon: "FaArrowsLeftRight", label: "Dot product" },
      ],
      whyTitle: "In plain words",
      why: [
        "**Cosine:** same direction? Bigger = closer (max 1).",
        "**L2:** straight-line distance. Smaller = closer (0 = same).",
        "**Dot:** direction and length. Bigger = closer.",
      ],
      exampleTitle: "The formulas",
      trace:
`Cosine   A.B / (|A| |B|)
L2       sqrt( sum (Ai - Bi)^2 )
Dot      sum Ai * Bi

For normalised vectors, cosine = dot.`,
      takeaway: "Know whether your score means \"higher is closer\" or \"lower is closer\".",
    },
    // Added by hand in PowerPoint: a worked example of the three metrics.
    { kind: "image", full: true, src: "similarity_metrics_worked_example.png", alt: "Cosine, L2 and dot product worked out for two 3-D vectors" },

    // ---------------------------------------------------------------- retrieval quality
    {
      kind: "explainer",
      title: "Cutting Documents into Pieces",
      demo: "05_langchain/05_6_text_splitters.py",
      split: [1, 1.45],
      what: "We don't search or send whole documents. We cut them into small pieces (chunks) and work with the best few.",
      why: [
        "The context window fills up fast.",
        "Fewer tokens = faster, cheaper calls.",
        "Small, focused pieces match questions better.",
      ],
      exampleTitle: "Ways to cut",
      right: [
        { type: "table", size: 10, widths: [1.35, 2.3, 1.45], head: ["Strategy", "Cuts at", "Good for"], rows: [
          ["Fixed-size", "Every N characters, with overlap", "Quick prototypes"],
          ["Sentence", "Sentence or paragraph ends", "Articles, reports"],
          ["Recursive", "Paragraph → sentence → word, until it fits", "**Most RAG**"],
          ["Structure", "Headings and sections", "Manuals, Markdown"],
          ["Semantic", "Where the topic changes", "High-quality RAG"],
        ] },
      ],
      terms: "This is called **chunking**. Overlap stops an idea being cut in half.",
      takeaway: "Small, focused pieces find better answers.",
    },
    {
      kind: "explainer",
      title: "Search Wide, Then Sort Carefully",
      demo: M + "04_7_reranking.py",
      split: [1, 1.15],
      what: "Step 1: a fast vector search finds 10 candidates. Step 2: a slower, smarter model reads each one with the question and re-orders them.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Find 10 fast" },
        { icon: "FaArrowDownWideShort", label: "Re-order" },
        { icon: "FaTrophy", label: "Best first" },
      ],
      why: [
        "Step 1 must not miss anything (recall).",
        "Step 2 puts the best on top (precision).",
        "Test it: for \"wrong size shoes\" it got worse.",
      ],
      exampleTitle: "\"I want my money back\"",
      trace:
`Vector search order:
 1 My payment failed but money was deducted
 2 When will I get my refund?
After re-ordering:
 1 When will I get my refund?
 2 My payment failed but money was deducted`,
      terms: "This is **reranking**. Our reranker: mxbai-rerank-xsmall-v1, local, ~150 MB.",
      takeaway: "Cast a wide net, then put the best first.",
    },
    // Added by hand in PowerPoint.
    { kind: "image", title: "Reranker", titleSize: 28, src: "reranker_bi_vs_cross_encoder.png", box: { x: 0, y: 0.68, w: 10, h: 4.27 } },
    // The deck's version of this slide was reworked by hand (a native-shape process diagram and a
    // "Fusion Options" box with equations). This reproduces its text; the layout is approximate.
    {
      title: "Hybrid Search",
      subtitle: "Keyword search and semantic search fail in different places – use both",
      demo: M + "04_8_hybrid_search.py",
      blocks: [
        { type: "compare", size: 10, cols: [
          { title: "Keyword search", color: "navy", items: ["Finds exact words", "Good for terms, codes and acronyms (\"NEFT\", \"GSTIN\")"] },
          { title: "Semantic search", color: "teal", items: ["Finds meaning", "Example: “refund” <-> “return money”"] },
          { title: "Hybrid = both", color: "coral", items: ["Best of both worlds", "Support, legal, medical, e-commerce"] },
        ] },
        { type: "callout", eyebrow: "Example", text: "\"Refund by NEFT for my COD order?\" – keyword search catches the exact terms NEFT and COD; semantic search understands \"refund\"." },
        { type: "cols", ratio: [1.2, 1], cols: [
          [
            { type: "text", size: 10.5, text: "**Hybrid Search process**" },
            { type: "chain", size: 9, items: ["Query", "Score-k + Score-s", "Fusion", "Ranked results"] },
          ],
          [
            { type: "text", size: 9, text: "**Fusion Options – Weighted Average:** `α·Score-s + (1 – α)·Score-k` – combines normalized relevance scores" },
            { type: "text", size: 9, text: "**Reciprocal Rank Fusion (RRF):** `1/(k + Rank-k) + 1/(k + Rank-s)` – combines rankings rather than raw scores" },
          ],
        ] },
      ],
    },
    // Added by hand in PowerPoint: the 04_8 demo worked through by hand.
    { kind: "image", full: true, src: "hybrid_search_worked_example.png", alt: "Hybrid search worked example: TF-IDF and embedding scores fused by weighted average and RRF" },
    {
      kind: "explainer",
      title: "Hybrid Search on the FAQ",
      demo: M + "04_8_hybrid_search.py",
      split: [1, 1.5],
      what: "The 48 FAQs searched four ways: keywords only, meaning only, and two ways of combining them.",
      flow: [
        { icon: "FaFont", label: "Keyword" },
        { icon: "FaBrain", label: "Meaning" },
        { icon: "FaScaleBalanced", label: "Combine" },
      ],
      whyTitle: "What we saw",
      why: [
        "Each misses what the other finds.",
        "Combined, all three come out right.",
        "RRF ties on NEFT: ranks, not strengths.",
      ],
      exampleTitle: "Top answer for three questions",
      right: [
        { type: "table", size: 9.5, widths: [1.6, 1.15, 1.1, 0.55, 0.55], firstBold: false, head: ["Customer types", "Keyword", "Meaning", "50/50", "RRF"], rows: [
          ["\"How do I cancel my order?\"", "✓", "✓", "✓", "✓"],
          ["\"bill for my company\"", "✗ Return shipping", "✓ GST invoice", "✓", "✓"],
          ["\"NEFT\"", "✓ COD refund", "✗ Card declined", "✓", "tie"],
        ] },
      ],
      takeaway: "Keywords catch codes; meaning catches wording – use both.",
    },
    {
      kind: "explainer",
      title: "Seeing the Embeddings",
      demo: M + "04_9_umap_visualization.py",
      what: "Nobody can picture 384 dimensions. UMAP squeezes them down to 2D while keeping neighbours close, so you can plot them.",
      flow: [
        { icon: "FaFileLines", label: "48 questions" },
        { icon: "FaCubes", label: "384 numbers each" },
        { icon: "FaChartLine", label: "A 2D map" },
      ],
      why: [
        "See clusters – topics that group well.",
        "See overlaps – topics that get confused.",
        "A quick sanity check before you trust search.",
      ],
      exampleTitle: "On the FAQ map",
      trace:
`payments  - its own island
account   - its own island
warranty  - its own island
shipping and returns - partly overlap
   (so expect some mix-ups there)`,
      terms: "**UMAP** = Uniform Manifold Approximation and Projection.",
      takeaway: "Plot your embeddings before you trust them.",
    },
    {
      kind: "summary",
      title: "Module 04 Summary",
      subtitle: "What you built",
      built: [
        { tag: "chroma", title: "A help-desk FAQ in ChromaDB", text: "Store, query, CRUD and metadata filters" },
        { tag: "faiss", title: "The same FAQ in FAISS", text: "Exact and HNSW indexes, same distances" },
        { tag: "rerank", title: "Two-stage retrieval", text: "A local cross-encoder reorders the top 10" },
        { tag: "hybrid", title: "Hybrid search", text: "TF-IDF + embeddings fused by weights and by RRF" },
        { tag: "umap", title: "A map of the FAQ", text: "Question embeddings projected to 2D" },
      ],
      takeaways: [
        "Embeddings turn meaning into geometry",
        "Same embedding model for documents and queries",
        "ChromaDB is a database; FAISS is a toolkit of indexes",
        "Recall first, then rerank for precision",
        "Hybrid search covers what either method misses",
      ],
      next: "Module 05: LangChain Core",
    },
  ],
};
