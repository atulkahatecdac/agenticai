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
        { icon: "FaDatabase", title: "Use ChromaDB and FAISS", text: "CRUD, metadata filters, index types, a speed test" },
        { icon: "FaShuffle", title: "Retrieve better", text: "chunking, hybrid search, UMAP views, reranking" },
      ],
      agenda: [
        "Why RAG: retriever + generator",
        "Embeddings and embedding models (local and OpenAI)",
        "ChromaDB: storage, similarity, CRUD and filters",
        "Vector databases compared; FAISS and its indexes",
        "Benchmark: FAISS Flat vs HNSW vs ChromaDB",
        "Similarity metrics",
        "Chunking strategies: fixed, sentence, recursive",
        "Hybrid search: BM25 + meaning",
        "Visualising embeddings with UMAP",
        "Preview of module 14: reranking",
      ],
    },
    {
      kind: "explainer",
      title: "Why Do We Need RAG?",
      demo: "Concept",
      what: "An LLM knows general facts, but not your shop's own rules. RAG looks up your data first and puts it in the prompt.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Retriever" },
        { icon: "FaPlus", label: "Add to prompt" },
        { icon: "FaComment", label: "Generator (LLM)" },
      ],
      why: [
        "The LLM has never seen your return policy.",
        "Without it, it guesses – confidently.",
        "With it, it answers from facts, and can cite them.",
      ],
      exampleTitle: "Asha: \"Can I return the mouse I got on 20 Nov?\"",
      trace:
`LLM alone:
  "Most shops allow 30 days..."   <- a guess

Retriever:  searches our FAQ, finds
  "Mice can be returned within
   7 days of delivery."
Generator:  the LLM answers from that:
  "Only within 7 days of delivery,
   so by 27 Nov."`,
      terms: "RAG = **R**etrieve, **A**ugment the prompt, **G**enerate. This module builds the retriever; module 05 adds the generator.",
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
      exampleTitle: "Our shop's FAQ (48 questions)",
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

Answer: "Orders arrive in 3-5 working days..."`,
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
      demo: "Concept",
      split: [1, 1.5],
      what: "More numbers per sentence can capture more nuance – at the cost of storage and speed. Local models are free; API models cost per token.",
      whyTitle: "One rule",
      why: [
        "Use the same model for your records and your questions.",
        "Vectors from different models can't be compared.",
        "04_3 shows the error you get if you mix them.",
      ],
      exampleTitle: "Common choices",
      right: [
        { type: "table", size: 10, widths: [2.1, 1.6, 0.9], head: ["Model", "From", "Numbers"], rows: [
          ["text-embedding-3-small", "OpenAI API", "1536"],
          ["text-embedding-3-large", "OpenAI API", "3072"],
          ["all-MiniLM-L6-v2", "sentence-transformers", "384"],
          ["all-mpnet-base-v2", "sentence-transformers", "768"],
          ["bge-base-en-v1.5", "BAAI (Hugging Face)", "768"],
          ["nomic-embed-text", "Ollama (local)", "768"],
        ] },
      ],
      takeaway: "Pick one model – and use it for everything.",
    },
    {
      kind: "explainer",
      title: "Local Model vs OpenAI Model",
      demo: M + "04_3_two_embedding_models.py",
      split: [1, 1.3],
      what: "The same 48 questions go into two collections: one embedded by MiniLM on your laptop, one by OpenAI's API. Then we ask both the same question.",
      flow: [
        { icon: "FaLaptop", label: "MiniLM: 384" },
        { icon: "FaCloud", label: "OpenAI: 1536" },
      ],
      whyTitle: "What we saw",
      why: [
        "Both put the same two answers on top.",
        "Distances are on different scales – compare ranks, not numbers.",
        "Mixing models fails straight away.",
      ],
      exampleTitle: "Our run: \"I want my money back\"",
      trace:
`MiniLM
   0.46  My payment failed but money was deducted
   0.50  When will I get my refund?
OpenAI
   1.04  My payment failed but money was deducted
   1.06  When will I get my refund?

MiniLM query against the OpenAI collection ->
Collection expecting embedding with dimension
of 1536, got 384`,
      terms: "In code: **SentenceTransformerEmbeddingFunction** and **OpenAIEmbeddingFunction**, passed to **create_collection**.",
      takeaway: "Start free and local; switch models only if quality needs it.",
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
      takeaway: "Exact when small; approximate when big.",
    },
    {
      kind: "explainer",
      title: "Three FAISS Indexes on the FAQ",
      demo: M + "04_5_faiss_search.py",
      split: [1, 1.35],
      what: "The same 48 vectors go into Flat, IVF and HNSW. IVF must be trained first: it learns the groups.",
      flow: [
        { icon: "FaListOl", label: "Flat: all" },
        { icon: "FaLayerGroup", label: "IVF: 2 of 4 groups" },
        { icon: "FaDiagramProject", label: "HNSW: hops" },
      ],
      whyTitle: "What we saw",
      why: [
        "Flat and HNSW agree.",
        "IVF missed the true best match: it never looked in that group.",
        "Search more groups (nprobe) = more accurate, slower.",
      ],
      exampleTitle: "Our run: \"My parcel hasn't come yet\"",
      trace:
`Flat  My package shows delivered but I did not...
      How can I track my package?
      When will my order arrive?
IVF   How can I track my package?
      When will my order arrive?
      Is express delivery available?
HNSW  same as Flat`,
      terms: "In code: **IndexFlatL2**, **IndexIVFFlat** + **train()** + **nprobe**, **IndexHNSWFlat**. With only 48 vectors FAISS warns that IVF has too few points to train on.",
      takeaway: "Approximate indexes can miss – measure before you trust them.",
    },
    {
      kind: "explainer",
      title: "Benchmark: Flat vs HNSW vs ChromaDB",
      demo: M + "04_6_benchmark_faiss_chroma.py",
      split: [1, 1.45],
      what: "50,000 vectors of 384 numbers, 200 searches, top 5 each. Recall = how many of the true top 5 (from Flat) each index also found.",
      flow: [
        { icon: "FaHammer", label: "Build" },
        { icon: "FaStopwatch", label: "Time searches" },
        { icon: "FaBullseye", label: "Check recall" },
      ],
      whyTitle: "What we saw",
      why: [
        "HNSW: ~50× faster than Flat, 99% recall.",
        "HNSW pays at build time – once.",
        "ChromaDB adds storage, ids and metadata on top.",
      ],
      exampleTitle: "Our run (your numbers will differ)",
      right: [
        { type: "table", size: 10.5, widths: [1.3, 1.0, 1.35, 0.9], head: ["Index", "Build", "Search / query", "Recall"], rows: [
          ["FAISS Flat", "0.01 s", "1.14 ms", "100%"],
          ["FAISS HNSW", "1.08 s", "0.02 ms", "99%"],
          ["ChromaDB", "6.26 s", "0.40 ms", "100%"],
        ] },
        { type: "text", size: 10.5, text: "**hnsw.efSearch = 64**: how many neighbours HNSW checks per search. Higher = more accurate, slower." },
      ],
      terms: "Pure random vectors make HNSW look bad (recall 18% in our first try): real embeddings come in groups, so the script makes grouped vectors.",
      takeaway: "Small data: anything works. Millions: HNSW, and measure recall.",
    },
    {
      kind: "explainer",
      title: "Measuring \"Close\"",
      demo: M + "04_7_similarity_metrics.py",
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
      demo: "Concept",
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
          ["Semantic", "Where the topic changes", "High-quality RAG (module 05)"],
        ] },
      ],
      terms: "This is called **chunking**. Overlap stops an idea being cut in half.",
      takeaway: "Small, focused pieces find better answers.",
    },
    {
      kind: "explainer",
      title: "Three Ways to Cut Our Policy",
      demo: M + "04_9_chunking_strategies.py",
      split: [1, 1.5],
      what: "Our policy page, cut three ways into chunks of about 200 characters. Then one question is asked of each set.",
      flow: [
        { icon: "FaScissors", label: "Fixed" },
        { icon: "FaGripLines", label: "Sentence" },
        { icon: "FaLayerGroup", label: "Recursive" },
      ],
      whyTitle: "What we saw",
      why: [
        "Fixed cuts words in half.",
        "Sentence and recursive keep whole sentences.",
        "Recursive also keeps sections apart.",
      ],
      exampleTitle: "Our run: \"How long is the warranty on a mouse?\"",
      trace:
`fixed      'warranty from delivery. Mice have a
            6-month warranty ... Physical damage,
            liquid damage and damage'
sentence   'Mobiles and keyboards have a 1-year
            warranty ... Mice have a 6-month
            warranty from delivery. Manufacturing...'
recursive  'Laptops have a 2-year warranty ...
            Mice have a 6-month warranty from
            delivery.'`,
      terms: "In code: **CharacterTextSplitter(separator=\"\")** for fixed, a few lines of Python for sentences, **RecursiveCharacterTextSplitter** for recursive.",
      takeaway: "Cut at natural boundaries – recursive is the usual default.",
    },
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
    // Added by hand in PowerPoint: the 04_8 demo worked through by hand (made when 04_8 used TF-IDF).
    { kind: "image", full: true, src: "hybrid_search_worked_example.png", alt: "Hybrid search worked example: keyword and embedding scores fused by weighted average and RRF" },
    {
      kind: "explainer",
      title: "Keyword Scores with BM25",
      demo: M + "04_8_hybrid_search.py",
      split: [1, 1.25],
      what: "BM25 is the classic keyword score: it counts the query's words in each entry, and rare words count more.",
      flow: [
        { icon: "FaFont", label: "Split into words" },
        { icon: "FaFilter", label: "Skip \"my\", \"for\"..." },
        { icon: "FaCalculator", label: "Score each entry" },
      ],
      whyTitle: "Good to know",
      why: [
        "We index question + answer.",
        "\"NEFT\" appears in one entry, so it scores high.",
        "Unknown words score 0.",
      ],
      exampleTitle: "The code",
      code:
`from rank_bm25 import BM25Okapi

bm25 = BM25Okapi([words(row["question"] + " " + row["answer"])
                  for row in FAQ])
scores = bm25.get_scores(words("NEFT"))    # one score per entry`,
      terms: "**BM25** = Best Matching 25, an improved TF-IDF. Our `words()` lower-cases, strips punctuation and skips very common words.",
      takeaway: "BM25 is the \"keyword\" half of hybrid search.",
    },
    {
      kind: "explainer",
      title: "Hybrid Search on the FAQ",
      demo: M + "04_8_hybrid_search.py",
      split: [1, 1.5],
      what: "The 48 FAQs searched four ways: keywords only (BM25), meaning only (embeddings), and two ways of combining them.",
      flow: [
        { icon: "FaFont", label: "Keyword" },
        { icon: "FaBrain", label: "Meaning" },
        { icon: "FaScaleBalanced", label: "Combine" },
      ],
      whyTitle: "What we saw",
      why: [
        "Each misses what the other finds.",
        "The 50/50 blend gets all three right.",
        "RRF ties on NEFT – it sees ranks, not strengths.",
      ],
      exampleTitle: "Our run: top answer for three questions",
      right: [
        { type: "table", size: 9.5, widths: [1.55, 1.15, 1.15, 0.55, 0.65], firstBold: false, head: ["Customer types", "Keyword", "Meaning", "50/50", "RRF"], rows: [
          ["\"How do I cancel my order?\"", "✓", "✓", "✓", "✓"],
          ["\"a bill for my company\"", "✗ no match", "✓ GST invoice", "✓", "✓"],
          ["\"NEFT\"", "✓ COD refund", "✗ Card declined", "✓", "✗ tie"],
        ] },
      ],
      takeaway: "Keywords catch codes; meaning catches wording – use both.",
    },
    {
      kind: "explainer",
      title: "Seeing the Embeddings",
      demo: M + "04_10_umap_visualization.py   (saves umap_faq.png)",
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
      exampleTitle: "On our FAQ map",
      trace:
`warranty  - its own island
account   - its own island
payments  - mostly together
shipping and orders - mixed together
   (so expect some mix-ups there)`,
      terms: "**UMAP** = Uniform Manifold Approximation and Projection.",
      takeaway: "Plot your embeddings before you trust them.",
    },
    { kind: "image", title: "The FAQ Map", titleSize: 28, src: "umap_faq.png", box: { x: 1.2, y: 0.75, w: 7.6, h: 5.07 }, alt: "UMAP map of the 48 FAQ questions, coloured by category" },
    {
      kind: "explainer",
      title: "Preview: Search Wide, Then Sort Carefully",
      demo: M + "04_11_reranking.py   (more in module 14)",
      split: [1, 1.2],
      what: "Step 1: a fast vector search finds 10 candidates. Step 2: a slower, smarter model reads each one with the question and re-orders them.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Find 10 fast" },
        { icon: "FaArrowDownWideShort", label: "Re-order" },
        { icon: "FaTrophy", label: "Best first" },
      ],
      why: [
        "Step 1 must not miss anything (recall).",
        "Step 2 puts the best on top (precision).",
        "Test it: for \"monthly instalments\" it got worse.",
      ],
      exampleTitle: "Our run: \"The keyboard I got has a stuck key\"",
      trace:
`Vector search order:
 1 How do I reset my password?    <- "key"
 2 How do I delete my account?
 3 I received the wrong item
After re-ordering:
 1 I received a damaged product
 2 I received the wrong item`,
      terms: "This is **reranking**. Our reranker: mxbai-rerank-xsmall-v1, local, ~150 MB.",
      takeaway: "Cast a wide net, then put the best first – and test it on your data.",
    },
    // Added by hand in PowerPoint.
    { kind: "image", title: "Reranker", titleSize: 28, src: "reranker_bi_vs_cross_encoder.png", box: { x: 0, y: 0.68, w: 10, h: 4.27 } },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Search the Library FAQ",
      demo: "04_rag/04_12_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. 16 FAQ questions in ChromaDB; answer three member questions.", "2. \"How long do I get?\" with and without a category filter.", "3. \"OPAC\": BM25 vs embeddings – which finds renewing?", "4. Chunk the rules; does one chunk hold the whole answer?"],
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
      title: "Module 04 Summary",
      subtitle: "What you built",
      built: [
        { tag: "chroma", title: "The shop FAQ in ChromaDB", text: "Store, query, CRUD and metadata filters" },
        { tag: "models", title: "Two embedding models", text: "Local MiniLM vs OpenAI text-embedding-3-small" },
        { tag: "faiss", title: "FAISS indexes and a benchmark", text: "Flat, IVF, HNSW – speed vs recall" },
        { tag: "chunks", title: "Three chunking strategies", text: "Fixed, sentence and recursive on our policy" },
        { tag: "hybrid", title: "Hybrid search", text: "BM25 + embeddings, weighted and RRF" },
        { tag: "umap", title: "A map of the FAQ", text: "Question embeddings projected to 2D" },
      ],
      takeaways: [
        "Embeddings turn meaning into geometry",
        "Same embedding model for documents and queries",
        "ChromaDB is a database; FAISS is a toolkit of indexes",
        "Approximate indexes are fast – measure their recall",
        "Hybrid search covers what either method misses",
      ],
      next: "Module 05: LangChain Core",
    },
  ],
};
