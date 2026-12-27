const M = "05_langchain_llamaindex/";

module.exports = {
  section: "Session 5 – LLM Apps with LangChain and LlamaIndex",
  slides: [
    {
      kind: "opener",
      eyebrow: "Session 5",
      title: "Building LLM Apps with LangChain and LlamaIndex",
      subtitle: "Two popular toolkits that give you ready-made parts for prompts, models, retrieval and memory",
      goals: [
        { icon: "FaLink", title: "Build chains", text: "prompt → model → parser with LangChain" },
        { icon: "FaCode", title: "Get objects, not text", text: "structured output with Pydantic" },
        { icon: "FaBookOpen", title: "RAG in a few lines", text: "with LangChain and with LlamaIndex" },
        { icon: "FaComments", title: "Remember the chat", text: "memory and chat engines" },
      ],
      agenda: [
        "Why use a toolkit?",
        "LangChain: your first chain",
        "Structured output",
        "RAG with LangChain",
        "A chatbot with memory",
        "RAG with LlamaIndex",
        "A LlamaIndex chat engine",
        "LangChain or LlamaIndex?",
        "Exercise: library apps",
      ],
    },
    {
      kind: "explainer",
      title: "Why Use a Toolkit?",
      demo: "Concept",
      what: "In sessions 3–4 we wrote every step by hand. Toolkits give the same steps as ready-made parts that fit together.",
      flow: [
        { icon: "FaFileImport", label: "Loaders" },
        { icon: "FaScissors", label: "Splitters" },
        { icon: "FaDatabase", label: "Vector stores" },
        { icon: "FaBrain", label: "Models" },
      ],
      why: [
        "Swap one model or database for another easily.",
        "Loaders for PDFs, web pages, Notion, ...",
        "Less code for the common cases.",
      ],
      exampleTitle: "Two toolkits",
      trace:
`LangChain   build apps from small parts joined
            with |  (prompts, models, tools ...)

LlamaIndex  built around your documents:
            load -> index -> ask`,
      takeaway: "Same ideas as by hand – fewer lines.",
    },
    {
      kind: "explainer",
      title: "LangChain: Your First Chain",
      demo: M + "05_1_langchain_first_chain.py",
      split: [1, 1.2],
      what: "A chain joins parts with the | sign: a prompt template, then the model, then a parser. Each part takes the previous part's output.",
      flow: [
        { icon: "FaFileLines", label: "Prompt" },
        { icon: "FaBrain", label: "Model" },
        { icon: "FaFilter", label: "Parser" },
      ],
      why: [
        "{message} is a blank filled in at run time.",
        "invoke() for one input, batch() for many.",
        "The parser keeps just the reply text.",
      ],
      exampleTitle: "The code and a reply",
      code:
`prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a friendly support assistant "
               "for an electronics shop. Reply in one sentence."),
    ("user", "{message}"),
])
chain = prompt | ChatOpenAI(model="gpt-4o-mini") | StrOutputParser()

chain.invoke({"message": "Hi, my new mouse is not clicking properly."})
# I recommend checking the battery, cleaning the mouse,
# or trying it on a different surface ...`,
      codeSize: 8.5,
      terms: "The | way of joining parts is called **LCEL** (LangChain Expression Language).",
      takeaway: "Prompt | model | parser.",
    },
    {
      kind: "explainer",
      title: "Structured Output",
      demo: M + "05_2_structured_output.py",
      split: [1, 1.2],
      what: "Describe the fields you want with Pydantic. The model fills them in, and your code gets a Python object – not a paragraph.",
      why: [
        "Each field has a type and a description.",
        "Code can act on it: angry → route to a person.",
        "No fragile text parsing.",
      ],
      exampleTitle: "An angry return request",
      code:
`class ReturnRequest(BaseModel):
    product: str = Field(description="The product ...")
    order_id: str = Field(description="... or 'unknown'")
    reason: str = Field(description="Why, in a few words")
    angry: bool = Field(description="True if angry")

llm = ChatOpenAI(model="gpt-4o-mini") \\
        .with_structured_output(ReturnRequest,
                              method="function_calling")`,
      terms: "Result: **product='mouse', order_id='102', reason='double-clicks on its own', angry=True**.",
      takeaway: "Ask for fields, get an object.",
    },
    {
      kind: "explainer",
      title: "RAG with LangChain",
      demo: M + "05_3_langchain_rag.py",
      split: [1, 1.3],
      what: "The same retrieve → augment → generate as session 3, built from LangChain parts: PDF loader, splitter, Chroma, retriever, chain.",
      flow: [
        { icon: "FaFilePdf", label: "PyPDFLoader" },
        { icon: "FaScissors", label: "Splitter" },
        { icon: "FaDatabase", label: "Chroma retriever" },
      ],
      why: [
        "2 pages → 8 chunks of ~300 characters.",
        "Free Hugging Face embeddings.",
        "The retriever fills {context}; the question passes through.",
      ],
      exampleTitle: "The chain",
      code:
`chunks = RecursiveCharacterTextSplitter(
    chunk_size=300, chunk_overlap=50).split_documents(pages)
store = Chroma.from_documents(
    chunks, HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2"))
retriever = store.as_retriever(search_kwargs={"k": 3})

chain = ({"context": retriever | join_chunks,
          "question": RunnablePassthrough()}
         | prompt | ChatOpenAI(model="gpt-4o-mini")
         | StrOutputParser())`,
      codeSize: 8.5,
      terms: "\"I paid COD...\" → **NEFT bank transfer, 5–7 working days after inspection**.",
      takeaway: "Session 3's RAG, in LangChain parts.",
    },
    {
      kind: "explainer",
      title: "A Chatbot with Memory",
      demo: M + "05_4_chat_with_memory.py",
      split: [1, 1.2],
      what: "The model forgets everything between calls. \"Memory\" just means: keep a list of the messages so far and send it every time.",
      flow: [
        { icon: "FaList", label: "History list" },
        { icon: "FaPlus", label: "Add to prompt" },
        { icon: "FaReply", label: "Append the reply" },
      ],
      why: [
        "MessagesPlaceholder marks where the history goes.",
        "\"its warranty\" only works with the history.",
        "Empty history → the bot knows nothing about Asha.",
      ],
      exampleTitle: "Asha's chat",
      trace:
`Asha: Hi, I'm Asha. I bought a mouse last week.
Bot:  Hi Asha! Since you purchased a mouse last
      week, you can return it within 7 days ...
Asha: How long is its warranty?
Bot:  The warranty for the mouse is 6 months.
Asha: And if it were a keyboard?
Bot:  For a keyboard, the warranty is 1 year.

Empty history: What is my name, and what did I buy?
Bot:  I'm sorry, but I don't have access to ...`,
      takeaway: "Memory = send the conversation every time.",
    },
    {
      kind: "explainer",
      title: "RAG with LlamaIndex",
      demo: M + "05_5_llamaindex_rag.py",
      split: [1, 1.2],
      what: "LlamaIndex is built around documents: load them, build an index, ask. Splitting and embedding happen inside.",
      flow: [
        { icon: "FaFileImport", label: "Load" },
        { icon: "FaBook", label: "Index" },
        { icon: "FaCircleQuestion", label: "Query" },
      ],
      why: [
        "Settings picks the LLM and the embedding model.",
        "bge-small: a free model made for search.",
        "Each answer lists its source pieces and scores.",
      ],
      exampleTitle: "The code",
      code:
`Settings.llm = OpenAI(model="gpt-4o-mini")
Settings.embed_model = HuggingFaceEmbedding(
    model_name="BAAI/bge-small-en-v1.5")
Settings.chunk_size = 200

documents = SimpleDirectoryReader(
    input_files=[".../shop_policies.txt"]).load_data()
index = VectorStoreIndex.from_documents(documents)

response = index.as_query_engine(similarity_top_k=3) \\
    .query("I paid cash on delivery. How do I get my refund?")
# ... processed via bank transfer (NEFT) ... within
#     5 to 7 working days.   (3 sources, score 0.75)`,
      codeSize: 8.5,
      takeaway: "Load, index, ask.",
    },
    {
      kind: "explainer",
      title: "A LlamaIndex Chat Engine",
      demo: M + "05_6_llamaindex_chat.py",
      split: [1, 1.2],
      what: "A chat engine is a query engine with memory. It rewrites each follow-up into a full question – like we did by hand in session 3 – then searches.",
      flow: [
        { icon: "FaComments", label: "Follow-up" },
        { icon: "FaPenToSquare", label: "Condense" },
        { icon: "FaMagnifyingGlass", label: "Search, answer" },
      ],
      why: [
        "One line: as_chat_engine(chat_mode=\"condense_question\").",
        "\"And a keyboard?\" and \"Who picks it up?\" just work.",
      ],
      exampleTitle: "Three turns",
      trace:
`Customer: How long can I return a mouse?
Bot:      A mouse can be returned within 7 days
          of delivery.
Customer: And a keyboard?
Bot:      You can return a keyboard within 10 days
          of delivery.
Customer: Who picks it up?
Bot:      The courier partner ShipFast is responsible
          for picking up the returned mouse or
          keyboard within 2 working days ...`,
      takeaway: "Follow-ups handled for you.",
    },
    {
      kind: "explainer",
      title: "LangChain or LlamaIndex?",
      demo: "Concept",
      split: [1, 1.6],
      what: "Both can build the same apps, and they can be used together. Pick by what your app is mostly about.",
      whyTitle: "Rule of thumb",
      why: [
        "Mostly documents and search → LlamaIndex.",
        "Mostly steps, tools and agents → LangChain (and LangGraph).",
      ],
      exampleTitle: null,
      right: [
        { type: "table", size: 9.5, widths: [1.5, 2.0, 2.0], head: ["", "LangChain", "LlamaIndex"], rows: [
          ["Built around", "Small parts joined with |", "Your documents and indexes"],
          ["RAG", "Loader + splitter + store + chain", "Load → index → query engine"],
          ["Chat", "History in the prompt", "Chat engines"],
          ["Agents", "Tools; LangGraph for flows", "Agents over query engines"],
          ["Good first use", "Prompts, structured output", "Search over many documents"],
        ] },
      ],
      takeaway: "Same building blocks, different starting point.",
    },
    {
      kind: "explainer",
      title: "Exercise: Library Apps",
      demo: M + "05_7_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Build the WorldReads Library assistant with both toolkits.",
      whyTitle: "Your problems",
      why: [
        "1. Message → Pydantic object (name, book, intent).",
        "2. LangChain RAG over library_rules.txt.",
        "3. The same with LlamaIndex – same answers?",
        "4. Chat memory: child limit, then \"And an adult?\"",
      ],
      exampleTitle: "Try with",
      trace:
`"Hi, Emma Clarke here - can I keep Pride and
 Prejudice for two more weeks?"
  -> name, book, intent = renew

"How much is the fine for a book 30 days late?"
  -> $0.50 a day, up to $20 per book`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Session 5 Summary",
      subtitle: "What you built",
      built: [
        { tag: "chain", title: "A LangChain chain", text: "Prompt | model | parser, invoke and batch" },
        { tag: "object", title: "Structured output", text: "A ReturnRequest object from a message" },
        { tag: "rag", title: "LangChain RAG", text: "PDF → chunks → Chroma → chain" },
        { tag: "memory", title: "Chat memory", text: "The history sent every time" },
        { tag: "llama", title: "LlamaIndex RAG and chat", text: "Index, query engine, chat engine" },
      ],
      takeaways: [
        "Toolkits package the steps you wrote by hand",
        "Chains join parts with |",
        "Ask for structured output when code needs fields",
        "Memory = resend the conversation",
        "LlamaIndex: documents first; LangChain: steps first",
      ],
      next: "Session 6: Multimodal LLMs and Beyond",
    },
  ],
};

// Big, dark text for the projector (see big_text.js). Delete this line to go back to the normal size.
module.exports = require("../big_text").bigText(module.exports);
