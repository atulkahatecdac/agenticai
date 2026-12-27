const M = "02_vector_databases/";

module.exports = {
  section: "Session 2 – Working with Vector Databases",
  slides: [
    {
      kind: "opener",
      eyebrow: "Session 2",
      title: "Working with Vector Databases",
      subtitle: "Store embeddings with their text and details, keep them up to date, and search them fast",
      goals: [
        { icon: "FaDatabase", title: "Use a vector database", text: "store, query and filter with ChromaDB" },
        { icon: "FaPenToSquare", title: "Keep records current", text: "add, read, update, delete" },
        { icon: "FaBolt", title: "Know how search stays fast", text: "FAISS, exact vs approximate (HNSW)" },
        { icon: "FaScissors", title: "Cut documents well", text: "chunking before you store" },
      ],
      agenda: [
        "What a vector database adds",
        "Storing the FAQ in Chroma",
        "Asking questions, with filters",
        "Add, read, update, delete",
        "Choosing the embedding model",
        "How search stays fast: HNSW",
        "FAISS: exact vs approximate",
        "Chunking documents",
        "Popular vector databases",
        "Exercise: a library database",
      ],
    },
    {
      kind: "explainer",
      title: "What a Vector Database Adds",
      demo: "Concept",
      what: "In session 1 we kept vectors in a Python list. A vector database stores them on disk, with their text and details, and searches them fast.",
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
      title: "Storing the FAQ in Chroma",
      demo: M + "02_1_chroma_store.py",
      split: [1, 1.2],
      what: "Chroma embeds each question for us with a free local model, keeps the answer and category next to it, and saves it all to a folder.",
      flow: [
        { icon: "FaFolderOpen", label: "Open folder" },
        { icon: "FaTable", label: "Create collection" },
        { icon: "FaPlus", label: "add()" },
      ],
      why: [
        "Only the question is embedded – that's what we search.",
        "The answer rides along as metadata.",
        "chroma_db/ keeps it after the script ends.",
      ],
      exampleTitle: "The code",
      code:
`client = chromadb.PersistentClient(path="chroma_db")
collection = client.create_collection("faq")

collection.add(
    ids=[row["id"] for row in faq],
    documents=[row["question"] for row in faq],
    metadatas=[{"answer": row["answer"],
                "category": row["category"]}
               for row in faq],
)
print(collection.count())        # 48`,
      terms: "A **collection** is like a table. Default model: all-MiniLM-L6-v2 (384 numbers).",
      takeaway: "Embed the question; keep the answer alongside.",
    },
    {
      kind: "explainer",
      title: "Asking the Database",
      demo: M + "02_2_chroma_query.py",
      split: [1, 1.2],
      what: "query() embeds the question with the same model and returns the nearest records. where= narrows the search to one category first.",
      flow: [
        { icon: "FaMicrochip", label: "Embed question" },
        { icon: "FaFilter", label: "Filter (optional)" },
        { icon: "FaRankingStar", label: "Nearest first" },
      ],
      why: [
        "Distance: lower = closer.",
        "Filters stop a refund question matching a payment one.",
        "The answer comes from metadata – no LLM yet.",
      ],
      exampleTitle: "Two questions",
      trace:
`"My parcel hasn't come yet - where is it?"
  0.91  My package shows delivered but ...
  1.05  How can I track my package?
  1.07  When will my order arrive?

"Can I get my money back?"  where category=returns
  Best match: When will I get my refund?
  Answer: Refunds reach your original payment
          method 5-7 working days after ...`,
      terms: "In code: **collection.query(query_texts=[q], n_results=3, where={\"category\": \"returns\"})**.",
      takeaway: "Same model for questions and records; nearest wins.",
    },
    {
      kind: "explainer",
      title: "Add, Read, Update, Delete",
      demo: M + "02_3_chroma_crud.py",
      split: [1, 1.15],
      what: "Shop rules change. A vector database is still a database: you update and delete records, and Chroma re-embeds changed text for you.",
      whyTitle: "The operations",
      why: [
        "add / get by id / get with where=",
        "update: change text or metadata",
        "upsert: update if it exists, else add",
        "delete by id",
      ],
      exampleTitle: "Free delivery limit goes up",
      trace:
`After add:    2 records
Read id 9:    Free above Rs 999, otherwise Rs 49.
Updated id 9: Free above Rs 1499, otherwise Rs 49.
After upsert: 3 records
Shipping:     ['What are the delivery charges?',
               'Is express delivery available?']
After delete: 2 records`,
      terms: "These four are called **CRUD**: Create, Read, Update, Delete.",
      takeaway: "Keep the database in step with the business.",
    },
    {
      kind: "explainer",
      title: "Choosing the Embedding Model",
      demo: M + "02_4_choose_embedding_model.py",
      split: [1, 1.2],
      what: "Chroma uses the small free model unless you give it another. Plug in a bigger free Hugging Face model with an embedding function.",
      why: [
        "Each collection remembers its model.",
        "Questions are embedded with that same model.",
        "The bigger model fixes the \"stuck key\" mistake.",
      ],
      exampleTitle: "Two collections, same data",
      right: [
        { type: "code", size: 9.5, code:
`bigger_model = SentenceTransformerEmbeddingFunction(
    model_name="all-mpnet-base-v2")
bigger_faq = client.create_collection(
    "faq_bigger", embedding_function=bigger_model)` },
        { type: "trace", size: 9.5, trace:
`"The keyboard I got has a stuck key"
  small : How do I reset my password?
  bigger: I received a damaged product
"Do you take Paytm or GPay?"
  small : What payment methods do you accept?
  bigger: What payment methods do you accept?` },
      ],
      takeaway: "Choose the model per collection.",
    },
    {
      kind: "explainer",
      title: "How Search Stays Fast",
      demo: M + "02_5_faiss.py",
      what: "Comparing a question with millions of vectors is slow. Instead, the database hops through a graph of neighbours towards the closest ones.",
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
      exampleTitle: "Exact vs approximate",
      trace:
`Exact (Flat):  compare with every vector
               always right, slow at millions
Graph (HNSW):  visit a few hundred vectors
               fast, almost always right`,
      terms: "This index is **HNSW** (Hierarchical Navigable Small World). Chroma uses it by default.",
      takeaway: "Hop through neighbours instead of checking everything.",
    },
    { kind: "image", title: "HNSW on Our FAQ", src: "hnsw_overview.png", demo: M + "02_5_faiss.py", alt: "HNSW: a layered graph of neighbours over the 48 FAQ question vectors" },
    {
      kind: "explainer",
      title: "FAISS: Exact vs Approximate",
      demo: M + "02_5_faiss.py",
      split: [1, 1.25],
      what: "FAISS is a fast search library: no database, no text – just vectors in memory. It lets us time exact search against HNSW.",
      whyTitle: "What the numbers say",
      why: [
        "On 48 FAQ vectors both find the same answers.",
        "On 200,000 vectors HNSW is 50–180× faster.",
        "The search width is a dial: wider = more right, slower.",
      ],
      exampleTitle: "200,000 vectors, 100 searches",
      trace:
`Flat:              7.53 ms per search (exact)
HNSW, width  16:   0.04 ms, same best match 66%
HNSW, width 128:   0.17 ms, same best match 86%`,
      terms: "The width is **efSearch**. Real text data clusters better than our random test, so HNSW does better there.",
      takeaway: "Approximate is fast – measure how often it's right.",
    },
    {
      kind: "explainer",
      title: "Chunking: Cut Before You Store",
      demo: M + "02_6_chunking.py",
      split: [1, 1.25],
      what: "Long documents are cut into pieces (chunks) before embedding. A search returns whole chunks, so where you cut decides what comes back.",
      flow: [
        { icon: "FaFileLines", label: "Policy" },
        { icon: "FaScissors", label: "Cut" },
        { icon: "FaCubes", label: "Embed each" },
      ],
      why: [
        "Every 150 characters: cuts sentences in half.",
        "Paragraphs: complete, but long and mixed.",
        "Sentences: short and exact.",
      ],
      exampleTitle: "\"How long is the warranty on a mouse?\"",
      trace:
`--- fixed (150 chars) ---
warranty from delivery. Mice have a 6-month
warranty from delivery. Manufacturing defects
are repaired or replaced free of charge ...

--- paragraphs ---
Warranty  Laptops have a 2-year warranty ...
(the whole paragraph, 6 sentences)

--- sentences ---
Mice have a 6-month warranty from delivery.`,
      terms: "Chunks often **overlap** a little, so a fact cut at the edge is still whole in one of them.",
      takeaway: "Cut where meaning ends, not where a count ends.",
    },
    {
      kind: "explainer",
      title: "Popular Vector Databases",
      demo: "Concept",
      split: [1, 1.6],
      what: "They all store vectors and find the nearest. They differ in where they run and how big they grow.",
      whyTitle: "How to choose",
      why: [
        "Learning, prototypes: Chroma.",
        "Already on Postgres: pgvector.",
        "Huge scale, no servers to run: a managed service.",
      ],
      exampleTitle: null,
      right: [
        { type: "table", size: 9.5, widths: [1.3, 1.7, 2.3], head: ["Name", "Runs", "Good for"], rows: [
          ["Chroma", "In your app or a server", "Getting started, small apps"],
          ["FAISS", "A library, in memory", "Fast search inside your code"],
          ["pgvector", "Inside PostgreSQL", "Vectors next to your tables"],
          ["Pinecone", "Managed cloud service", "Large scale, no servers to run"],
          ["Qdrant, Weaviate, Milvus", "Server or cloud", "Large scale, rich filters"],
        ] },
      ],
      takeaway: "Same idea everywhere: store vectors, find the nearest.",
    },
    {
      kind: "explainer",
      title: "Exercise: A Library Database",
      demo: M + "02_7_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Build a vector database for the WorldReads Library FAQ and rules.",
      whyTitle: "Your problems",
      why: [
        "1. Store the 16 FAQ rows with answer and category.",
        "2. \"How long do I get?\" – with and without a filter.",
        "3. Adult card goes to $30: update the record.",
        "4. Chunk the rules two ways; which answers \"lost book\"?",
      ],
      exampleTitle: "To get started",
      trace:
`data/library_faq.csv     16 rows: id, category,
                         question, answer
data/library_rules.txt   Membership, Loans, Fines,
                         Lost and damaged books, ...

Fact to look for:
  "A lost book costs its price plus
   a $5 processing fee."`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Session 2 Summary",
      subtitle: "What you built",
      built: [
        { tag: "chroma", title: "The FAQ in ChromaDB", text: "Saved on disk with answers as metadata" },
        { tag: "query", title: "Queries with filters", text: "Nearest first, narrowed by category" },
        { tag: "crud", title: "Add, read, update, delete", text: "Keeping records in step with the shop" },
        { tag: "faiss", title: "Exact vs approximate", text: "FAISS Flat and HNSW, timed" },
        { tag: "chunks", title: "Three ways to chunk", text: "Fixed, paragraph, sentence" },
      ],
      takeaways: [
        "A vector database stores vectors, text and details",
        "Filters narrow the search before ranking",
        "HNSW trades a little accuracy for a lot of speed",
        "Chunking decides what a search can return",
        "Pick the database by where it runs and how big it grows",
      ],
      next: "Session 3: Developing RAG Systems",
    },
  ],
};

// Big, dark text for the projector (see big_text.js). Delete this line to go back to the normal size.
module.exports = require("../big_text").bigText(module.exports);
