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
        { icon: "FaBook", title: "Build a RAG pipeline", text: "over the shop's policy PDF: load, split, retrieve" },
        { icon: "FaEye", title: "Watch and combine", text: "callbacks, and one search over many sources" },
      ],
      agenda: [
        "LangChain overview; LCEL and Runnables",
        "Prompt templates and output parsers",
        "Conversation memory: buffer, summary, vector store",
        "Document loaders and text splitters",
        "The RAG pipeline over a PDF",
        "Retrievers: multi-query, compression",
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
        "**Blanks:** {persona} and {question}, filled on every call.",
        "**MessagesPlaceholder:** a slot for the chat history.",
        "**.partial():** fill some blanks now, the rest later.",
      ],
      exampleTitle: "05_1 (parts 1 and 3)",
      code:
`prompt = ChatPromptTemplate.from_messages([
    ("system", "You are {persona} at an online "
               "electronics shop. Answer in one sentence."),
    ("human", "{question}"),
])
chain = prompt | llm | StrOutputParser()
chain.invoke({"persona": "a friendly support agent",
              "question": "Do you deliver to Pune?"})
# -> Yes, we do deliver to Pune!

warranty_expert = prompt.partial(persona="the warranty expert")`,
      terms: "Part 2: with Asha's two earlier messages in the slot, the bot answers \"You purchased a mouse, and your order number is 102.\"",
      takeaway: "Write the prompt once; fill the blanks on every call.",
    },
    {
      kind: "explainer",
      title: "Three Output Parsers",
      demo: M + "05_2_output_parsers.py",
      split: [1, 1.2],
      what: "The model always replies with text. A parser turns it into what your code needs: a string, a dictionary, or a checked object.",
      flow: [
        { icon: "FaFont", label: "String" },
        { icon: "FaCode", label: "Dict" },
        { icon: "FaShieldHalved", label: "Checked object" },
      ],
      why: [
        "**StrOutputParser** – just the text.",
        "**JsonOutputParser** – a dict; the model picks the keys.",
        "**PydanticOutputParser** – your fields and types, or an error.",
      ],
      exampleTitle: "Our run: Asha's email, three ways",
      trace:
`1. Asha Rao requests a refund for a faulty
   wireless mouse from order 102.
2. {'customer_name': 'Asha Rao',
    'product': 'wireless mouse',
    'order_number': '102'}         <- text
3. customer='Asha Rao' order_id=102
   amount=799 wants='refund'       <- an int`,
      terms: "For 3 we wrote **class Complaint(BaseModel)** with customer: str, order_id: int, amount: int, wants: str.",
      takeaway: "Pick the parser by what your code does next.",
    },

    // ---------------------------------------------------------------- memory
    {
      kind: "explainer",
      title: "Three Kinds of Memory",
      demo: M + "05_3_memory_types.py",
      split: [1, 1.2],
      what: "The model forgets everything between calls. So we send it some of the past chat – but how much, and which part?",
      flow: [
        { icon: "FaListUl", label: "Buffer" },
        { icon: "FaCompress", label: "Summary" },
        { icon: "FaMagnifyingGlass", label: "Vector store" },
      ],
      why: [
        "**Buffer:** every message; grows without limit.",
        "**Summary:** short, but loses detail.",
        "**Vector store:** only the past messages that match.",
      ],
      exampleTitle: "Our run: \"Which order was the faulty product in?\"",
      trace:
`Buffer (6 messages):
  "The faulty product was in order 102."
Summary: "Asha Rao inquired about a wireless
  mouse order... the mouse stopped clicking"
  "I don't have access to specific order
   details."        <- the number was lost
Vector store: recalled 2 messages
  "The faulty product was in order 102."`,
      terms: "Built from **InMemoryChatMessageHistory**, one LLM call, and **InMemoryVectorStore**.",
      takeaway: "Send what you can afford – all, a summary, or the relevant bits.",
    },
    {
      kind: "explainer",
      title: "Old Names, New Way",
      demo: "Concept",
      split: [1, 1.6],
      what: "Older LangChain had ready-made memory classes. They are deprecated: today you build memory from small parts, or let LangGraph keep it (module 08).",
      whyTitle: "Why the change",
      why: [
        "The old classes hid what was sent.",
        "They didn't fit the pipe (LCEL).",
        "You'll still see them in old blogs.",
      ],
      exampleTitle: "Old class → what we use",
      right: [
        { type: "table", size: 10, widths: [2.3, 2.7], head: ["Old (deprecated)", "Today"], rows: [
          ["ConversationBufferMemory", "InMemoryChatMessageHistory"],
          ["ConversationSummaryMemory", "One LLM call that summarises"],
          ["VectorStoreRetrieverMemory", "A vector store of past messages"],
          ["ConversationChain", "prompt | llm + RunnableWithMessageHistory"],
          ["Saving to a database", "SQLChatMessageHistory (05_4)"],
        ] },
      ],
      takeaway: "Same ideas, smaller parts.",
    },
    {
      kind: "explainer",
      title: "An LCEL Chain with Memory",
      demo: M + "05_4_persistent_chatbot.py  (run it twice)",
      split: [1, 1.15],
      what: "Memory in RAM is lost when the program stops. This chain saves every message to a SQLite file and loads it back next time.",
      flow: [
        { icon: "FaDatabase", label: "Load history" },
        { icon: "FaRobot", label: "Answer" },
        { icon: "FaFloppyDisk", label: "Save the turn" },
      ],
      why: [
        "Chats continue across days.",
        "A restart or crash loses nothing.",
        "Each session id gets its own history.",
      ],
      exampleTitle: "Our run",
      trace:
`Run 1:  Messages saved from earlier runs: 0
  Asha: Hi, I'm Asha Rao. My mouse from
        order 102 stopped clicking.
  Asha: Can I get it replaced?
Run 2:  Messages saved from earlier runs: 4
  Asha: Remind me: which order was my
        problem about, and what was wrong?
  Bot:  Your issue was with order 102, where
        your mouse stopped clicking.`,
      terms: "In code: **RunnableWithMessageHistory(prompt | llm, get_history, ...)** + **SQLChatMessageHistory**.",
      takeaway: "Save every turn; load it back next time.",
    },

    // ---------------------------------------------------------------- RAG pipeline
    {
      kind: "explainer",
      title: "Five Document Loaders",
      demo: M + "05_5_document_loaders.py",
      split: [1, 1.15],
      what: "A loader reads a source and returns Documents: the text plus details (metadata) such as the file name or page number.",
      flow: [
        { icon: "FaFilePdf", label: "Source" },
        { icon: "FaFileImport", label: "Loader" },
        { icon: "FaFileLines", label: "Documents" },
      ],
      why: [
        "One loader per kind of source.",
        "Metadata travels with each piece – handy for citing.",
        "No loader for your format? Write one: lazy_load().",
      ],
      exampleTitle: "Our run: all about the shop",
      right: [
        { type: "table", size: 9.5, widths: [1.9, 2.2, 0.9], head: ["Loader", "Source", "Docs"], rows: [
          ["PyPDFLoader", "shop_policies.pdf (1 per page)", "2"],
          ["WebBaseLoader", "Wikipedia: Computer mouse", "1"],
          ["CSVLoader", "04_rag/faq.csv (1 per row)", "48"],
          ["NotionDirectoryLoader", "shop_wiki/ (1 per page)", "3"],
          ["ProductFAQLoader (ours)", "product_faq.txt (1 per product)", "5"],
        ] },
      ],
      takeaway: "Every source becomes the same thing: Documents.",
    },
    {
      kind: "explainer",
      title: "Two LangChain Splitters",
      demo: M + "05_6_text_splitters.py",
      split: [1, 1.2],
      what: "Module 04 compared ways to cut. LangChain gives you ready-made splitters: by size, or by meaning (where the topic seems to change).",
      flow: [
        { icon: "FaRulerHorizontal", label: "By size" },
        { icon: "FaBrain", label: "By meaning" },
      ],
      whyTitle: "What we saw",
      why: [
        "By size: 7 chunks of ~300 characters.",
        "By meaning: 6 chunks, 70 to 647 characters.",
        "Refunds and warranty stayed together – check your chunks!",
      ],
      exampleTitle: "Our run: the policy as one long line",
      trace:
`By meaning (SemanticChunker):
  (241) Delivery Orders placed before 2 pm...
  (70)  You can track your order on the...
  (394) Orders can be cancelled free...
  (647) Our courier partner ShipFast...
        ... free of charge during the
        warranty period.
  (293) Physical damage, liquid damage...
  (180) Cash on delivery is available...`,
      terms: "**RecursiveCharacterTextSplitter** cuts by size; **SemanticChunker** embeds every sentence and cuts where neighbours differ most.",
      takeaway: "Semantic cutting isn't magic – look at the chunks.",
    },
    {
      kind: "explainer",
      title: "The RAG Pipeline, End to End",
      demo: M + "05_7_rag_pipeline.py",
      split: [1, 1.15],
      what: "Five steps on the shop's policy PDF: load it, split it, embed and store the chunks, retrieve the right ones, generate an answer from them.",
      flow: [
        { icon: "FaFilePdf", label: "Load + split" },
        { icon: "FaDatabase", label: "Store" },
        { icon: "FaMagnifyingGlass", label: "Retrieve" },
        { icon: "FaComment", label: "Generate" },
      ],
      why: [
        "The answer comes from the PDF, not from memory.",
        "\"If it's not there, say you don't know.\"",
        "Our run missed the \"when\": that chunk wasn't found.",
      ],
      exampleTitle: "Our run",
      trace:
`Pages: 2   Chunks: 8
Question: I paid cash on delivery for my
  mouse. If I return it, how and when do I
  get my money?
  page 1: below that, a delivery fee of...
  page 1: within 10 days of delivery...
  page 1: ...cash on delivery orders are
          refunded by bank transfer (NEFT)
Answer: ...refunded by bank transfer (NEFT).
  The return must be within 7 days...`,
      takeaway: "Index once, answer many times – and check what was retrieved.",
    },
    {
      kind: "explainer",
      title: "Retrievers",
      demo: "Concept",
      split: [1, 1.7],
      what: "A retriever decides which chunks reach the LLM. The normal one finds the most similar ones; others are smarter about it.",
      whyTitle: "Start with",
      why: [
        "**VectorStore:** the default.",
        "**MultiQuery:** for everyday wording (05_8).",
        "**ContextualCompression:** less noise (05_9).",
        "**Ensemble:** for many sources (05_11).",
      ],
      exampleTitle: "Seven kinds, in one line each",
      right: [
        { type: "table", size: 9.5, widths: [1.55, 3.45], head: ["Retriever", "What it does"], rows: [
          ["VectorStore", "Finds the most similar chunks"],
          ["MultiQuery", "Rewrites the question 3 ways, merges results"],
          ["ContextualCompression", "Keeps only the relevant sentences"],
          ["SelfQuery", "Turns words into filters (category = returns)"],
          ["ParentDocument", "Matches small pieces, returns the big section"],
          ["MultiVector", "Several vectors per document (summary, Qs)"],
          ["Ensemble", "Runs several, merges the rankings (RRF)"],
        ] },
      ],
      takeaway: "The retriever decides what the LLM gets to see.",
    },
    {
      kind: "explainer",
      title: "Single Query vs Multi-Query",
      demo: M + "05_8_multi_query_retriever.py",
      split: [1, 1.25],
      what: "Customers say \"spilled coffee\"; the policy says \"liquid damage\". Multi-query lets the LLM reword the question and searches with every version.",
      flow: [
        { icon: "FaUser", label: "Everyday words" },
        { icon: "FaClone", label: "3 rewordings" },
        { icon: "FaLayerGroup", label: "More chunks" },
      ],
      whyTitle: "What we saw",
      why: [
        "Single query: 2 chunks, no \"liquid damage\".",
        "Its answer even invented a Rs 49 repair fee.",
        "Multi-query found the right chunk.",
      ],
      exampleTitle: "Our run: \"I spilled coffee on my laptop, will you fix it for free?\"",
      trace:
`Single:  * Warranty Laptops have a 2-year...
         * below that, a delivery fee of Rs 49
Answer:  No ... will incur a delivery fee of
         Rs 49 for repairs.            <- wrong
Multi:   * Warranty Laptops have a 2-year...
         * from a power surge are not covered
           by the warranty...          <- new
         * below that, a delivery fee of Rs 49
Answer:  No, physical damage such as liquid
         damage is not covered.`,
      terms: "In code: **MultiQueryRetriever.from_llm(retriever=retriever, llm=llm)**.",
      takeaway: "Reword the question to find what the plain search misses.",
    },
    {
      kind: "explainer",
      title: "Keep Only What Answers the Question",
      demo: M + "05_9_contextual_compression.py",
      split: [1, 1.2],
      what: "A chunk usually holds more than the answer. Contextual compression lets an LLM cut each retrieved chunk down to the relevant sentences – or drop it.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "3 chunks" },
        { icon: "FaScissors", label: "LLM extracts" },
        { icon: "FaCompress", label: "Short context" },
      ],
      why: [
        "Fewer tokens for the final answer.",
        "Less noise, fewer wrong answers.",
        "Costs one extra LLM call per chunk.",
      ],
      exampleTitle: "Our run: \"How long is the warranty on a mouse?\"",
      trace:
`Whole chunks:
  (290 chars) Warranty Laptops have a 2-year...
  (281 chars) within 10 days of delivery...
  (275 chars) below that, a delivery fee...
Compressed:
  (43 chars) Mice have a 6-month warranty
             from delivery.
  (68 chars) Laptops, mobiles and mice can be
             returned within 7 days of delivery.
Characters sent to the LLM: 846 -> 111`,
      terms: "In code: **ContextualCompressionRetriever(base_compressor=LLMChainExtractor.from_llm(llm), base_retriever=retriever)**.",
      takeaway: "Retrieve wide, then keep only what matters.",
    },
    {
      kind: "explainer",
      title: "Callbacks: Watching Every Step",
      demo: M + "05_10_callbacks.py",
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
      exampleTitle: "05_10 (part 1)",
      code:
`class StepLogger(BaseCallbackHandler):
    def on_llm_start(self, serialized, prompts, **kwargs):
        print("[model started] prompt:", prompts[0])

    def on_llm_end(self, response, **kwargs):
        print("[model finished] tokens:", ...)

chain.invoke({"question": "Can I return a mouse?"},
             config={"callbacks": [StepLogger()]})`,
      terms: "Our run: 43 tokens for part 1; part 2, two questions: 80 tokens, $0.000025.",
      takeaway: "Hook into each step to see what happened.",
    },
    {
      title: "One Retriever over Many Sources",
      subtitle: "Company knowledge lives in PDFs, wikis and databases – search them all with one call",
      demo: M + "05_11_combining_retrievers.py",
      split: [1, 1.2],
      left: [
        { type: "tree", boxW: 1.3, size: 10, rows: [["Question"], [{ label: "EnsembleRetriever", fill: "navy" }], ["Policy PDF", "Wiki (Notion)", "Limits DB"], [{ label: "One fused list (RRF)", fill: "teal" }]] },
      ],
      right: [
        { type: "code", caption: "05_11_combining_retrievers.py (condensed)", code:
`pages = PyPDFLoader("shop_policies.pdf").load()
wiki_docs = NotionDirectoryLoader("shop_wiki").load()

class LimitsRetriever(BaseRetriever):
    def _get_relevant_documents(self, query, ...):
        ...   # SQL lookup – not vectors at all

combined = EnsembleRetriever(
    retrievers=[policy_retriever, wiki_retriever,
                LimitsRetriever()],
    weights=[1/3, 1/3, 1/3])` },
        { type: "text", size: 11, color: "slate", text: "Any retriever works in the ensemble – even a custom one over SQL." },
      ],
    },
    {
      kind: "explainer",
      title: "Our Run: Many Sources",
      demo: M + "05_11_combining_retrievers.py",
      split: [1, 1.5],
      what: "\"Explain the refund process for a returned product.\" Each source answers part of it; the ensemble interleaves them by rank.",
      flow: [
        { icon: "FaFilePdf", label: "Customer rules" },
        { icon: "FaBook", label: "Staff steps" },
        { icon: "FaDatabase", label: "Approval limits" },
      ],
      whyTitle: "What we saw",
      why: [
        "The PDF says when and how money comes back.",
        "The wiki says who does what.",
        "The database adds who must approve.",
      ],
      exampleTitle: "The fused list",
      trace:
`[shop_policies.pdf] ...Refunds Returned
    products are inspected at our Nashik...
[Return and Refund Process.md] # Return and
    Refund Process ... Step-by-step process
[limits database] Refunds up to Rs 5,000:
    the support desk approves on its own.
[shop_policies.pdf] ...cash on delivery
    orders are refunded by bank transfer
[limits database] Rs 5,001 to Rs 50,000: lead
[limits database] above Rs 50,000: manager`,
      takeaway: "One question, every source, one ranked list.",
    },

    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: A Library RAG Chat",
      demo: "05_langchain/05_12_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. An LCEL RAG chain over library_rules.txt.", "2. Add memory: three turns, then \"What was my name?\"", "3. Single vs multi-query for \"kid's book late, do I pay?\"", "4. A checked answer with PydanticOutputParser."],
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
      title: "Module 05 Summary",
      subtitle: "What you built",
      built: [
        { tag: "LCEL", title: "Chains", text: "prompt | llm | parser, composed with LCEL" },
        { tag: "memory", title: "Memory", text: "Buffer, summary, vector-store; a chain with saved memory" },
        { tag: "RAG", title: "A RAG pipeline", text: "Over the shop's policy PDF, end to end" },
        { tag: "retrieve", title: "Better retrieval", text: "Multi-query vs single query; compression" },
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
