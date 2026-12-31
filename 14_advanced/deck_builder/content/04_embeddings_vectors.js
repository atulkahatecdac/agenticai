const M = "04_rag/";

module.exports = {
  section: "Module 04 – Embeddings and Vector Databases",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 04",
      title: "Embeddings, Vector Databases and Semantic Search",
      subtitle: "Turn meaning into numbers, store them, and find the closest matches fast – then build your first RAG by hand",
      goals: [
        { icon: "FaCubes", title: "Search by meaning", text: "embeddings, closeness, a search by hand" },
        { icon: "FaDatabase", title: "Use a vector database", text: "ChromaDB: store, ask, change, filter" },
        { icon: "FaBook", title: "Build RAG by hand", text: "with sources, \"I don't know\" and follow-ups" },
        { icon: "FaBolt", title: "Go deeper", text: "HNSW, FAISS, hybrid search, UMAP, reranking" },
      ],
      agenda: [
        "Why words are not enough; your first embedding",
        "How close are two meanings? Search by hand",
        "ChromaDB: store, ask, change and filter",
        "Choosing an embedding model (local, OpenAI)",
        "Chunking: fixed, sentence, recursive",
        "RAG by hand; with and without RAG",
        "Sources, \"I don't know\", follow-up questions",
        "How search stays fast: HNSW and FAISS",
        "Hybrid search: BM25 + meaning",
        "Embedding maps (UMAP); preview of reranking",
      ],
    },
    // -------------------- 1. Meaning as numbers (sessions 1 and 3 of 16_PGP-Agentic course 3 explain these the same way)
    {
      kind: "explainer",
      title: "Why Words Are Not Enough",
      demo: "Concept",
      what: "Customers rarely use the same words as your FAQ. A search that matches words misses questions that mean the same thing.",
      flow: [
        { icon: "FaComment", label: "\"Where is my parcel?\"" },
        { icon: "FaXmark", label: "Few shared words" },
        { icon: "FaCircleQuestion", label: "Nothing found" },
      ],
      whyTitle: "Why it fails",
      why: [
        "\"parcel\" vs \"order\", \"come\" vs \"arrive\".",
        "Synonyms, typos, other languages.",
        "We need to compare meanings, not letters.",
      ],
      exampleTitle: "Same meaning, different words",
      trace:
`Customer:  "Where is my parcel?"
FAQ:       "When will my order arrive?"

Words in common:   only "my"
Meaning in common: almost all of it`,
      takeaway: "Search by meaning, not by matching words.",
    },
    {
      kind: "explainer",
      title: "Your First Embedding",
      demo: M + "04_0a_first_embedding.py",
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
      demo: M + "04_0b_how_close.py",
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
      title: "Search by Meaning, by Hand",
      demo: M + "04_0c_search_by_hand.py",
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
        "No database yet: just a list of vectors.",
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
      title: "Measuring \"Close\"",
      demo: M + "04_7_similarity_metrics.py",
      split: [1, 1.15],
      what: "Three common ways to score how close two vectors are. For two of them bigger is closer; for one, smaller is.",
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
    // -------------------- 2. A vector database
    {
      kind: "explainer",
      title: "What a Vector Database Adds",
      demo: "Concept",
      what: "So far our vectors lived in a Python list. A vector database stores them on disk, with their text and details, and searches them fast.",
      flow: [
        { icon: "FaFloppyDisk", label: "Saved on disk" },
        { icon: "FaTags", label: "Text + details" },
        { icon: "FaBolt", label: "Fast search" },
      ],
      why: [
        "Embed once, reuse after a restart.",
        "Filter by details: only \"returns\" questions.",
        "Millions of records, still milliseconds.",
      ],
      exampleTitle: "One record",
      trace:
`id:        "1"
document:  "When will my order arrive?"   <- embedded
metadata:  answer   = "Orders arrive in 3-5 ..."
           category = "shipping"
embedding: [-0.058, -0.035, 0.027, ...]  (384)`,
      terms: "**document** = the text that is embedded. **metadata** = extra details stored as they are.",
      takeaway: "A database built for \"find the closest\".",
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
        "Each vector is indexed too, so search stays fast.",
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
    // -------------------- 3. RAG by hand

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
      terms: "RAG = **R**etrieve, **A**ugment the prompt, **G**enerate. You have the retriever already: it is the vector search.",
      takeaway: "Look it up first, then answer.",
    },
    {
      kind: "explainer",
      title: "RAG in Three Steps",
      demo: M + "04_9a_rag_by_hand.py",
      split: [1, 1.2],
      what: "Retrieve the policy sentences closest to the question, paste them into the prompt, and let the LLM answer from them.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Retrieve" },
        { icon: "FaPlus", label: "Augment" },
        { icon: "FaComment", label: "Generate" },
      ],
      why: [
        "Retrieve: the vector search you just built.",
        "Augment: a prompt with the found text.",
        "Generate: the LLM writes the answer.",
      ],
      exampleTitle: "\"Mouse came 20 Nov, today 24 Nov. Return it?\"",
      trace:
`Retrieved:
  - Laptops, mobiles and mice can be returned
    within 7 days of delivery.
  - Mice have a 6-month warranty from delivery.
  - Mouse pads, cables and screen guards cannot
    be returned once opened.

Answer: Yes, you can return your mouse as it is
        within the 7-day return period.`,
      terms: "**RAG** = Retrieval-Augmented Generation.",
      takeaway: "Look it up, paste it in, then answer.",
    },
    {
      kind: "explainer",
      title: "The RAG Code",
      demo: M + "04_9a_rag_by_hand.py",
      split: [1, 1.35],
      what: "A few lines on top of what you already know: a Chroma query and one LLM call with the found text in the prompt.",
      whyTitle: "Look for",
      why: [
        "n_results=3: how many sentences to find.",
        "\"ONLY this shop policy\" keeps it to the facts.",
        "The Responses API: one call, text back.",
      ],
      exampleTitle: "Retrieve → augment → generate",
      code:
`# Retrieve
found = store.query(query_texts=[question],
                    n_results=3)["documents"][0]

# Augment
context = "\\n".join(found)
prompt = (f"Answer the customer using ONLY this shop "
          f"policy.\\n\\nPolicy:\\n{context}\\n\\n"
          f"Customer: {question}")

# Generate
answer = client.responses.create(
    model="gpt-4o-mini", input=prompt).output_text`,
      takeaway: "RAG is a search plus a prompt.",
    },
    {
      kind: "explainer",
      title: "With and Without RAG",
      demo: M + "04_9b_with_and_without_rag.py",
      split: [1, 1.3],
      what: "The same two questions, asked twice: once alone, once with the three closest policy sentences.",
      why: [
        "Without RAG: plausible but not our rules.",
        "With RAG: our numbers and conditions.",
        "Same model – just a better prompt.",
      ],
      exampleTitle: "Two questions",
      trace:
`How long is the warranty on a mouse?
  Without RAG: ... typically ranges from one to
               three years ...
  With RAG:    Mice have a 6-month warranty from
               delivery.

Can I pay for a Rs 12,000 laptop in EMIs?
  Without RAG: Yes ... if the store offers that
               payment option.
  With RAG:    Yes ... using a credit card for a
               duration of 3 or 6 months.`,
      takeaway: "Same model – the facts make the difference.",
    },
    {
      kind: "explainer",
      title: "Answers with Sources",
      demo: M + "04_9c_answers_with_sources.py",
      split: [1, 1.25],
      what: "Number each retrieved chunk and ask the model to put the number after each fact. Now every claim can be checked.",
      why: [
        "Customers trust an answer they can verify.",
        "Support staff see which rule was used.",
        "A fact with no number is a warning sign.",
      ],
      exampleTitle: "\"My mouse stopped working. Warranty?\"",
      trace:
`Answer: The warranty for your mouse is 6 months
from delivery [1]. To make a warranty claim, reply
to your order email with a photo of the product
and a short description of the fault [1].

Sources:
  [1] Warranty section
  [2] Returns section
  [3] Refunds section`,
      terms: "Instruction used: **\"After each fact, add the source number in square brackets, like [2].\"**",
      takeaway: "Number the sources; ask for the numbers back.",
    },
    {
      kind: "explainer",
      title: "Saying \"I Don't Know\"",
      demo: M + "04_9d_dont_know.py",
      split: [1, 1.2],
      what: "When nothing close is found, the bot should say so. Two guards: drop search results that are too far away, and tell the model to admit gaps.",
      flow: [
        { icon: "FaRuler", label: "Too far? drop" },
        { icon: "FaFilter", label: "Nothing left?" },
        { icon: "FaHandshake", label: "Hand to a person" },
      ],
      why: [
        "The limit (1.3) was found by trying questions.",
        "No context → no LLM call at all.",
        "A polite \"don't know\" beats a wrong answer.",
      ],
      exampleTitle: "Three questions",
      trace:
`How long is the warranty on a laptop?
  Closest distance: 0.52 -> 3 sentence(s) kept
  Answer: Laptops have a 2-year warranty ...

Do you sell printers?
  Closest distance: 1.58 -> 0 sentence(s) kept
  Answer: Sorry, I don't have that information.
          Please chat with our support team.

Who is the CEO of the shop?
  Closest distance: 1.56 -> 0 sentence(s) kept`,
      takeaway: "No good match, no made-up answer.",
    },
    {
      kind: "explainer",
      title: "Follow-up Questions",
      demo: M + "04_9e_follow_up_questions.py",
      split: [1, 1.25],
      what: "\"And how long does that take?\" means nothing on its own, so the search finds the wrong thing. First let the LLM rewrite it into a full question.",
      flow: [
        { icon: "FaComments", label: "Chat so far" },
        { icon: "FaPenToSquare", label: "Rewrite question" },
        { icon: "FaMagnifyingGlass", label: "Then search" },
      ],
      why: [
        "\"that\" points back into the chat.",
        "One small LLM call fixes the search.",
        "The bot can now hold a real conversation.",
      ],
      exampleTitle: "After \"Where will my refund go?\"",
      trace:
`Follow-up: And how long does that take?
Search with the follow-up alone finds:
  Our courier partner ShipFast picks up returned
  products within 2 working days ...     <- wrong

Rewritten: How long does it take for my refund to
           process back to my original payment
           method?
Search finds:
  Refunds are processed within 5 to 7 working
  days after the returned product is inspected.`,
      terms: "This step is often called **query rewriting** or **condensing** the question.",
      takeaway: "Rewrite follow-ups before you search.",
    },
    // -------------------- 4. Going deeper: speed and better retrieval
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
    // Added by hand in PowerPoint (2026-11); ported here so a rebuild keeps it.
    { kind: "image", title: "Hierarchical Navigable Small World (HNSW)", src: "hnsw_overview.png", box: { x: 0.05, y: 0.77, w: 9.9, h: 4.82 }, alt: "HNSW: a layered graph of neighbours for fast nearest-neighbour search" },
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
      title: "Exercise: Library Search and RAG",
      demo: "04_rag/04_12_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. FAQ in ChromaDB; answer three questions.", "2. \"How long do I get?\" with and without a filter.", "3. \"catalogue\": BM25 vs embeddings – which finds renewing?", "4. Chunk the rules: is the answer whole?", "5. RAG by hand: \"My book is 10 days late. What do I owe?\""],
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
        { tag: "meaning", title: "Search by meaning, by hand", text: "Embeddings and cosine similarity, no database" },
        { tag: "chroma", title: "The shop FAQ in ChromaDB", text: "Store, query, CRUD, filters; two embedding models" },
        { tag: "RAG", title: "RAG by hand", text: "Sources, \"I don't know\", follow-up questions" },
        { tag: "faiss", title: "FAISS indexes and a benchmark", text: "Flat, IVF, HNSW – speed vs recall" },
        { tag: "hybrid", title: "Hybrid search", text: "BM25 + embeddings, weighted and RRF" },
        { tag: "umap", title: "A map of the FAQ", text: "Question embeddings projected to 2D" },
      ],
      takeaways: [
        "Embeddings turn meaning into geometry",
        "Same embedding model for documents and queries",
        "RAG is a search plus a prompt",
        "Approximate indexes are fast – measure their recall",
        "Hybrid search covers what either method misses",
      ],
      next: "Module 05: LangChain Core",
    },
  ],
};
