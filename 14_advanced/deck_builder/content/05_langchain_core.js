const M = "05_langchain/";
const LCEL = M + "05_0_langchain_lcel.py";

module.exports = {
  section: "Module 05 – LangChain Core",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 05",
      title: "LangChain Core",
      subtitle: "Compose LLM apps from small parts, give them memory, and ground them in your own documents",
      goals: [
        { icon: "FaLink", title: "Compose chains with LCEL", text: "prompt | llm | parser, and the Runnables behind the pipe" },
        { icon: "FaMemory", title: "Add conversation memory", text: "buffer, summary and vector-store memory; persistence" },
        { icon: "FaBook", title: "Build a RAG pipeline", text: "loaders, splitters, embeddings, retrievers" },
        { icon: "FaEye", title: "Observe and combine", text: "callbacks, and one retriever over many sources" },
      ],
      agenda: [
        "LangChain overview; LCEL and Runnables",
        "Prompt templates and output parsers",
        "Conversation memory, session and persistent",
        "Document loaders and text splitters",
        "The RAG pipeline end to end",
        "Retriever types, with a worked example",
        "Callbacks",
        "Combining several retrievers",
        "Hands-on: Q&A bot over PDFs",
      ],
    },
    {
      kind: "explainer",
      title: "LangChain at a Glance",
      demo: LCEL,
      split: [1, 1.05],
      what: "LangChain is an open-source toolkit of parts for LLM apps – models, prompts, parsers, retrievers, tools – that plug together.",
      flow: [
        { icon: "FaFileLines", label: "prompt" },
        { icon: "FaRobot", label: "llm" },
        { icon: "FaFilter", label: "parser" },
      ],
      why: [
        "Swap one part without rewriting the rest.",
        "Join parts with a pipe: prompt | llm | parser.",
        "One package per provider: langchain-openai…",
      ],
      exampleTitle: "How LangChain grew up",
      right: [
        { type: "table", size: 10.5, widths: [1.3, 1.7, 1.5], head: ["When", "Style", "Today"], rows: [
          ["Early", "LLMChain", "Old – skip it"],
          ["Middle", "SequentialChain", "Old – skip it"],
          ["Now", "Pipes (LCEL)", "**Use this**"],
          ["Agents", "LangGraph", "**Complex flows**"],
        ] },
      ],
      terms: "The pipe style is called **LCEL** (LangChain Expression Language); each part is a **Runnable**.",
      takeaway: "Small parts, joined with a pipe.",
    },
    // Made by hand in PowerPoint: chain objects (LLMChain) vs Runnables composed with LCEL.
    { kind: "image", title: "LCEL: Everything Is a Runnable", titleSize: 28, src: "lcel_chain_objects_vs_runnables.png", box: { x: 0.34, y: 0.85, w: 9.32, h: 4.26 }, demo: LCEL },
    {
      kind: "explainer",
      title: "Three Kinds of Prompt Template",
      demo: M + "05_1_prompt_templates.py  (PROVIDER = \"google\" or \"openai\")",
      split: [1, 1.15],
      what: "A prompt template is text with blanks. LangChain fills the blanks when you call it.",
      whyTitle: "Three kinds",
      why: [
        "**ChatPromptTemplate:** blanks like {tone} and {topic}.",
        "**MessagesPlaceholder:** a slot for the chat history.",
        "**.partial():** fill some blanks now, the rest later.",
      ],
      exampleTitle: "All three",
      code:
`prompt = ChatPromptTemplate.from_messages([
    ("system", "... {tone} ..."),
    MessagesPlaceholder(variable_name="history"),
    ("human", "{question}"),
])

frozen = prompt.partial(tone="formal")   # fill one now

chain = frozen | llm | parser
chain.invoke({"history": chat_history,
              "question": "What is my name?"})`,
      takeaway: "Write the prompt once; fill the blanks on every call.",
    },
    {
      kind: "explainer",
      title: "Three Output Parsers",
      demo: M + "05_2_output_parsers.py  (PROVIDER = \"google\" or \"openai\")",
      split: [1, 1.15],
      what: "The LLM always returns text. A parser turns it into what your code needs: a string, a dictionary, or a checked object.",
      flow: [
        { icon: "FaFont", label: "String" },
        { icon: "FaCode", label: "Dict" },
        { icon: "FaShieldHalved", label: "Checked object" },
      ],
      why: [
        "**StrOutputParser** – just the text.",
        "**JsonOutputParser** – a dict; the LLM picks the shape.",
        "**PydanticOutputParser** – your shape, or an error.",
      ],
      exampleTitle: "The strictest one",
      code:
`class CityInfo(BaseModel):
    name: str
    country: str
    population: int
    famous_for: list[str]

parser = PydanticOutputParser(pydantic_object=CityInfo)
chain = prompt | llm | parser
result = chain.invoke({"city": "Paris"})
result.population        # an int, checked`,
      takeaway: "Pick the parser by what your code does next.",
    },

    // ---------------------------------------------------------------- memory
    {
      kind: "explainer",
      title: "Three Ways to Remember a Chat",
      demo: M + "05_3_memory_types.py",
      what: "The LLM forgets everything between calls. So we send it some of the past conversation – but how much, and which part?",
      flow: [
        { icon: "FaListUl", label: "Everything" },
        { icon: "FaCompress", label: "A summary" },
        { icon: "FaMagnifyingGlass", label: "The relevant bits" },
      ],
      why: [
        "**Everything:** simple, but grows without limit.",
        "**A summary:** short, but loses detail.",
        "**Relevant bits:** searches the past; scales well.",
      ],
      exampleTitle: "Six turns about a laptop",
      trace:
`Turns: bought laptop, returns, dead battery,
       delivery, replacement, support

Everything: all 6 turns, every time
Summary:    "Bought a laptop, battery problem,
             now wants a replacement"
Relevant:   "How do I replace it?"
            -> turns 5, 2 and 3`,
      terms: "These are **buffer**, **summary** and **vector-store** memory.",
      takeaway: "Send what you can afford – all, a summary, or the relevant bits.",
    },
    {
      kind: "explainer",
      title: "Memory That Survives a Restart",
      demo: M + "05_4_persistent_chatbot.py",
      what: "Memory in RAM is lost when the program stops. Save each turn to a database, and load it back next time.",
      flow: [
        { icon: "FaDatabase", label: "Load history" },
        { icon: "FaRobot", label: "Answer" },
        { icon: "FaFloppyDisk", label: "Save the turn" },
      ],
      why: [
        "Chats can continue across days.",
        "A restart or crash loses nothing.",
        "Real assistants need it.",
      ],
      exampleTitle: "Two runs, one memory",
      trace:
`Run 1:  session id: priya
        "I'm planning a trip to Goa."
        saved to SQLite
(program stops)
Run 2:  session id: priya
        "Where was I going?"
        history loaded -> "To Goa."`,
      terms: "**Session memory** lives in RAM; **persistent memory** lives in a database.",
      takeaway: "Save every turn; load it back next time.",
    },

    // ---------------------------------------------------------------- RAG pipeline
    {
      kind: "explainer",
      title: "Loading and Cutting Documents",
      demo: M + "05_5_document_loaders.py, " + M + "05_6_text_splitters.py",
      split: [1, 1.1],
      what: "A loader reads a file and returns Documents (text + details). A splitter cuts them into chunks small enough to embed.",
      flow: [
        { icon: "FaFilePdf", label: "File" },
        { icon: "FaFileImport", label: "Loader" },
        { icon: "FaScissors", label: "Splitter" },
      ],
      why: [
        "One loader per format: PDF, web, CSV, Notion…",
        "PyPDFLoader gives one Document per page.",
        "The recursive splitter keeps sentences whole.",
      ],
      exampleTitle: "The code",
      code:
`loader = PyPDFLoader("banking.pdf")
documents = loader.load()          # one per page

splitter = RecursiveCharacterTextSplitter(
    chunk_size=150, chunk_overlap=20)
chunks = splitter.split_documents(documents)`,
      terms: "**SemanticChunker** cuts where the topic changes instead of counting characters.",
      takeaway: "Load, then cut into pieces.",
    },
    {
      kind: "explainer",
      title: "The RAG Pipeline, End to End",
      demo: M + "05_7_rag_pipeline.py  (LOCAL = True runs it all on Ollama)",
      split: [1, 1.05],
      what: "Two halves. Prepare the documents once; then answer as many questions as you like.",
      whyTitle: "Once: prepare",
      why: [
        "Load the files.",
        "Cut them into chunks.",
        "Embed each chunk; store it in a vector DB.",
      ],
      exampleTitle: "Every question: answer",
      trace:
`1. embed the question (same model)
2. retriever finds the top-k chunks
3. prompt = chunks + question
4. LLM writes a grounded answer`,
      terms: "Vector DB: Chroma, FAISS or Pinecone – the pipeline stays the same.",
      takeaway: "Index once, answer many times.",
    },
    {
      kind: "explainer",
      title: "Retrievers",
      demo: M + "05_8_retrievers.py",
      split: [1, 1.7],
      what: "A retriever decides which chunks reach the LLM. The default finds the most similar ones; others are smarter about it.",
      whyTitle: "Start with",
      why: [
        "**Vector store:** the default.",
        "**Multi-query:** for vague questions.",
        "**Ensemble:** for many sources.",
      ],
      exampleTitle: "Seven kinds, in one line each",
      right: [
        { type: "table", size: 9.5, widths: [1.55, 3.45], head: ["Retriever", "What it does"], rows: [
          ["VectorStore", "Finds the most similar chunks"],
          ["MultiQuery", "Rewrites the question 3 ways, merges results"],
          ["ContextualCompression", "Keeps only the relevant sentences"],
          ["SelfQuery", "Turns words into filters (department = HR)"],
          ["ParentDocument", "Matches small pieces, returns the big section"],
          ["MultiVector", "Several vectors per document (summary, Qs)"],
          ["Ensemble", "Runs several, merges the rankings (RRF)"],
        ] },
      ],
      takeaway: "The retriever decides what the LLM gets to see.",
    },
    {
      kind: "explainer",
      title: "Retrievers, Worked Through",
      demo: M + "05_8_retrievers.py",
      split: [1, 1.7],
      what: "One HR question, seven retrievers – what each hands to the LLM.",
      whyTitle: "The question",
      why: [
        "\"What is the work-from-home policy for employees with children?\"",
      ],
      exampleTitle: "What comes back",
      right: [
        { type: "table", size: 9.5, widths: [1.55, 3.45], head: ["Retriever", "Hands to the LLM"], rows: [
          ["VectorStore", "Chunks about WFH, remote work, children"],
          ["MultiQuery", "Also finds \"WFH policy for parents\", \"flexible work for carers\""],
          ["ContextualCompression", "The same text, minus sentences not about parents"],
          ["SelfQuery", "Matching text, filtered to department = HR"],
          ["ParentDocument", "The whole HR section around \"up to 3 days a week\""],
          ["MultiVector", "The policy, found via its summary"],
          ["Ensemble", "Keyword + vector results, merged"],
        ] },
      ],
      takeaway: "Same question, different retrievers, different context.",
    },
    {
      kind: "explainer",
      title: "Callbacks: Watching Every Step",
      demo: M + "05_9_callbacks.py",
      split: [1, 1.3],
      what: "A callback is your function that LangChain calls on every event: a chain starts, the LLM starts, a token arrives, a tool runs.",
      flow: [
        { icon: "FaPlay", label: "Event" },
        { icon: "FaBell", label: "Your function" },
        { icon: "FaTerminal", label: "Log / measure" },
      ],
      whyTitle: "Questions it answers",
      why: [
        "What prompt was sent? What came back?",
        "How many tokens? How long?",
        "Which tool ran? Did anything fail?",
      ],
      exampleTitle: "05_9_callbacks.py",
      code:
`class LifecycleLogger(BaseCallbackHandler):
    def on_chain_start(self, serialized, inputs, **kw):
        print(f"[chain started] input={inputs}")
    def on_llm_start(self, serialized, prompts, **kw):
        print(f"[llm call started] {len(prompts)} prompt(s)")
    def on_llm_end(self, response, **kw):
        print("[llm call ended]")

chain.invoke({"question": "What is a p-value?"},
             config={"callbacks": [LifecycleLogger()]})`,
      terms: "Module 09 (LangSmith) records all of this for you.",
      takeaway: "Hook into every step to see what happened.",
    },
    {
      title: "One Retriever over Many Sources",
      subtitle: "Company knowledge lives in PDFs, wikis and databases – search them all with one call",
      demo: M + "05_10_combining_retrievers.py",
      split: [1, 1.2],
      left: [
        { type: "tree", boxW: 1.3, size: 10, rows: [["Question"], [{ label: "EnsembleRetriever", fill: "navy" }], ["Policy PDF", "Wiki (Notion)", "Limits DB"], [{ label: "One fused list (RRF)", fill: "teal" }]] },
      ],
      right: [
        { type: "code", caption: "05_10_combining_retrievers.py (condensed)", code:
`policy_pages = PyPDFLoader(pdf_path).load()
wiki_docs = NotionDirectoryLoader(wiki_path).load()

class ReimbursementLimitsRetriever(BaseRetriever):
    def _get_relevant_documents(self, query, ...):
        ...   # SQL lookup – not vectors at all

ensemble_retriever = EnsembleRetriever(
    retrievers=[policy_retriever, wiki_retriever,
                limits_retriever],
    weights=[1/3, 1/3, 1/3])` },
        { type: "text", size: 11, color: "slate", text: "Any retriever works in the ensemble – even a custom one over SQL." },
      ],
    },
    {
      kind: "explainer",
      title: "Hands-on: Q&A Bot over PDFs",
      demo: M + "05_11_langchain_qa_bot.py",
      what: "A small web app that answers questions about an insurance PDF – only from the text it finds.",
      flow: [
        { icon: "FaPlay", label: "Run the bot" },
        { icon: "FaWindowMaximize", label: "Open playground" },
        { icon: "FaCircleQuestion", label: "Ask" },
      ],
      whyTitle: "Steps",
      why: [
        "Run 05_11_langchain_qa_bot.py (Chroma by default).",
        "Open localhost:8000/ask/playground/",
        "Then set VECTOR_STORE = \"faiss\" – same app.",
      ],
      exampleTitle: "Chroma vs FAISS here",
      trace:
`Chroma:  a folder of files, saved for you
FAISS:   one .index file + one .pkl file
         save_local() / load_local()`,
      terms: "The web app is served with **LangServe**.",
      takeaway: "Swap the vector store; the app stays the same.",
    },
    {
      kind: "summary",
      title: "Module 05 Summary",
      subtitle: "What you built",
      built: [
        { tag: "LCEL", title: "Chains", text: "prompt | llm | parser, composed with LCEL" },
        { tag: "memory", title: "Memory", text: "Buffer, summary, vector-store; a persistent chatbot" },
        { tag: "RAG", title: "A RAG pipeline", text: "Load → split → embed → store → retrieve → generate" },
        { tag: "multi", title: "Many sources, one retriever", text: "PDF + wiki + SQL fused with RRF" },
        { tag: "app", title: "A PDF Q&A bot", text: "LangServe over Chroma or FAISS" },
      ],
      takeaways: [
        "In modern LangChain, everything is a Runnable joined with |",
        "Pick memory by what you can afford to send",
        "Chunking often matters more than the vector DB",
        "The retriever decides what the LLM gets to see",
        "Callbacks make every step observable",
      ],
      next: "Module 06: LangChain Agents and Tool Use",
    },
  ],
};
