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
        { icon: "FaEye", title: "Watch and combine", text: "callbacks, and one search over many sources" },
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
      demo: M + "05_1_prompt_templates.py",
      split: [1, 1.15],
      what: "A prompt template is text with blanks. LangChain fills the blanks when you call it.",
      whyTitle: "Three kinds",
      why: [
        "**Blanks:** {tone} and {topic}, filled on every call.",
        "**MessagesPlaceholder:** a slot for the chat history.",
        "**.partial():** fill some blanks now, the rest later.",
      ],
      exampleTitle: "05_1 (parts 1 and 3)",
      code:
`prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a {tone} assistant "
               "who explains things simply."),
    ("human", "Explain {topic} in one sentence."),
])
chain = prompt | llm | StrOutputParser()
print(chain.invoke({"tone": "joking",
                    "topic": "ai agents"}))

formal_prompt = prompt.partial(tone="formal")
# tone is fixed from now on`,
      terms: "Run: \"AI agents are like super-smart robots… a digital sidekick that never needs coffee breaks!\"",
      takeaway: "Write the prompt once; fill the blanks on every call.",
    },
    {
      kind: "explainer",
      title: "Three Output Parsers",
      demo: M + "05_2_output_parsers.py",
      split: [1, 1.15],
      what: "The model always replies with text. A parser turns it into what your code needs: a string, a dictionary, or a checked object.",
      flow: [
        { icon: "FaFont", label: "String" },
        { icon: "FaCode", label: "Dict" },
        { icon: "FaShieldHalved", label: "Checked object" },
      ],
      why: [
        "**StrOutputParser** – just the text.",
        "**JsonOutputParser** – a dict; the model picks the keys.",
        "**PydanticOutputParser** – your fields, or an error.",
      ],
      exampleTitle: "The checked one",
      code:
`class CityInfo(BaseModel):
    name: str
    country: str
    population: int
    famous_for: list[str]

parser = PydanticOutputParser(pydantic_object=CityInfo)
chain = prompt | llm | parser
city = chain.invoke({
    "city": "Paris",
    "format_instructions":
        parser.get_format_instructions()})
print(city.population)      # 2148000 - an int`,
      takeaway: "Pick the parser by what your code does next.",
    },

    // ---------------------------------------------------------------- memory
    {
      kind: "explainer",
      title: "Three Ways to Remember a Chat",
      demo: M + "05_3_memory_types.py",
      what: "The model forgets everything between calls. So we send it some of the past chat – but how much, and which part?",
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
      exampleTitle: "Six turns about a laptop (our run)",
      trace:
`Summary: "The customer inquired about the
          return policy, delivery charges and
          support for a faulty laptop
          battery, and wants a replacement."
New question: "My battery drains fast"
  recalled: The laptop battery is not
            working properly.
  recalled: I want to replace the laptop.`,
      terms: "These are **buffer**, **summary** and **vector-store** memory.",
      takeaway: "Send what you can afford – all, a summary, or the relevant bits.",
    },
    {
      kind: "explainer",
      title: "Memory That Survives a Restart",
      demo: M + "05_4_persistent_chatbot.py  (run it twice, same name)",
      split: [1, 1.1],
      what: "Memory in RAM is lost when the program stops. This chatbot saves every turn to a SQLite file and loads it back next time.",
      flow: [
        { icon: "FaDatabase", label: "Load history" },
        { icon: "FaRobot", label: "Answer" },
        { icon: "FaFloppyDisk", label: "Save the turn" },
      ],
      why: [
        "Chats continue across days.",
        "A restart or crash loses nothing.",
        "Each name gets its own history.",
      ],
      exampleTitle: "Two runs (our test)",
      trace:
`Run 1:  Your name: priya
        Saved messages for priya: 0
        You: I'm planning a trip to Goa.
Run 2:  Your name: priya
        Saved messages for priya: 2
        You: Where was I going?
        Bot: You mentioned planning a trip
             to Goa.`,
      terms: "In code: **RunnableWithMessageHistory** + **SQLChatMessageHistory**.",
      takeaway: "Save every turn; load it back next time.",
    },

    // ---------------------------------------------------------------- RAG pipeline
    {
      kind: "explainer",
      title: "Loading and Cutting Documents",
      demo: M + "05_5_document_loaders.py, " + M + "05_6_text_splitters.py",
      split: [1, 1.15],
      what: "A loader reads a file and returns Documents. A splitter cuts them into chunks – by size, or where the topic changes.",
      flow: [
        { icon: "FaFilePdf", label: "File" },
        { icon: "FaFileImport", label: "Loader" },
        { icon: "FaScissors", label: "Splitter" },
      ],
      why: [
        "PDF: one Document per page (569 here).",
        "CSV: one per row. Notion export: one per page.",
        "Cut by size → can cut mid-topic. By meaning → 3 clean topics.",
      ],
      exampleTitle: "05_6: three topics, two splitters",
      trace:
`By size (150 characters):
  * Photosynthesis ... releases oxygen.
  * releases oxygen. The stock market ...
    interest rates to rise next
  * rates to rise next month. To cook ...
By meaning:
  * Photosynthesis ...
  * The stock market ...
  * To cook pasta ...`,
      terms: "**RecursiveCharacterTextSplitter** cuts by size; **SemanticChunker** cuts by meaning.",
      takeaway: "Load, then cut into pieces.",
    },
    {
      kind: "explainer",
      title: "The RAG Pipeline, End to End",
      demo: M + "05_7_rag_pipeline.py",
      split: [1, 1.1],
      what: "Five steps on a 569-page data-science textbook: load it, cut it, store it, find the right chunks, answer from them.",
      flow: [
        { icon: "FaFilePdf", label: "Load + cut" },
        { icon: "FaDatabase", label: "Store" },
        { icon: "FaMagnifyingGlass", label: "Find" },
        { icon: "FaComment", label: "Answer" },
      ],
      why: [
        "The answer comes from the book, not from memory.",
        "\"If it's not there, say you don't know.\"",
        "Store once; ask as many questions as you like.",
      ],
      exampleTitle: "Our run",
      trace:
`Pages: 569   Chunks: 1703
Question: What is a p-value and how is
          it used in hypothesis testing?
  found on pages 179, 179, 191, 187
Answer: A p-value is the probability of
  a result as extreme as the sample,
  if the null hypothesis is true ...`,
      takeaway: "Index once, answer many times.",
    },
    {
      kind: "explainer",
      title: "Retrievers",
      demo: M + "05_8_retrievers.py",
      split: [1, 1.7],
      what: "A retriever decides which chunks reach the LLM. The normal one finds the most similar ones; others are smarter about it.",
      whyTitle: "Start with",
      why: [
        "**Normal (vector store):** the default.",
        "**Multi-query:** for casual questions (05_8).",
        "**Ensemble:** for many sources (05_10).",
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
      title: "Casual Question, Textbook Words",
      demo: M + "05_8_retrievers.py",
      what: "People ask in everyday words; the book says \"p-value\" and \"significance\". Multi-query lets the LLM reword the question and searches with every version.",
      flow: [
        { icon: "FaUser", label: "Casual question" },
        { icon: "FaClone", label: "3 rewordings" },
        { icon: "FaLayerGroup", label: "More pages found" },
      ],
      why: [
        "The normal search finds pages that share words.",
        "Rewordings reach the hypothesis-testing chapter.",
        "Pages vary a little run to run – the LLM rewrites each time.",
      ],
      exampleTitle: "\"…does my test result matter or is it just luck?\"",
      trace:
`Normal:      pages 75, 139, 139, 280
             (measurement, coin flips,
              a COVID test example)
Multi-query: also 178, 179, 193
             (hypothesis testing) <- new`,
      terms: "In code: **MultiQueryRetriever.from_llm(retriever=..., llm=llm)**.",
      takeaway: "Reword the question to find what the plain search misses.",
    },
    {
      kind: "explainer",
      title: "Callbacks: Watching Every Step",
      demo: M + "05_9_callbacks.py",
      split: [1, 1.25],
      what: "A callback is your own function that LangChain calls when something happens – for example when the model starts or finishes.",
      flow: [
        { icon: "FaPlay", label: "Model starts" },
        { icon: "FaBell", label: "Your function" },
        { icon: "FaTerminal", label: "Log / count" },
      ],
      why: [
        "See the exact prompt that was sent.",
        "Count tokens and cost (get_openai_callback).",
        "Module 09 (LangSmith) records all of this for you.",
      ],
      exampleTitle: "05_9 (part 1)",
      code:
`class StepLogger(BaseCallbackHandler):
    def on_llm_start(self, serialized, prompts, **kwargs):
        print("[model started] prompt:", prompts[0])

    def on_llm_end(self, response, **kwargs):
        print("[model finished]")

chain.invoke({"question": "What is a p-value?"},
             config={"callbacks": [StepLogger()]})`,
      terms: "Part 2, two questions: 102 tokens, $0.000045.",
      takeaway: "Hook into each step to see what happened.",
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
      kind: "summary",
      title: "Module 05 Summary",
      subtitle: "What you built",
      built: [
        { tag: "LCEL", title: "Chains", text: "prompt | llm | parser, composed with LCEL" },
        { tag: "memory", title: "Memory", text: "Buffer, summary, vector-store; a persistent chatbot" },
        { tag: "RAG", title: "A RAG pipeline", text: "Load → split → embed → store → retrieve → generate" },
        { tag: "multi", title: "Many sources, one retriever", text: "PDF + wiki + SQL fused with RRF" },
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
