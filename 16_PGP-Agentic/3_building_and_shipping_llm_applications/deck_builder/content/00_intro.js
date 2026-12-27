module.exports = {
  section: "Introduction",
  slides: [
    {
      kind: "cover",
      eyebrow: "Building and Shipping",
      title: "LLM Applications",
      description: "PGP Course 3: embeddings, vector databases, RAG, LangChain, multimodal models, security, evaluation and fine-tuning – and an app in Docker.",
      author: "Atul Kahate",
      authorLink: "linkedin.com/in/atulkahate",
      repo: "github.com/atulkahatecdac/agenticai",
      footnote: "Sessions 1–10  ·  Demo code: 16_PGP-Agentic/3_building_and_shipping_llm_applications",
      journey: [
        { icon: "FaCubes", title: "Find by meaning", text: "Embeddings, semantic search, vector databases" },
        { icon: "FaBookOpen", title: "Answer from your data", text: "RAG, advanced retrieval, LangChain, LlamaIndex" },
        { icon: "FaImage", title: "Beyond text", text: "Images, speech, a complete app in Docker" },
        { icon: "FaShieldHalved", title: "Make it safe", text: "Prompt injection, PII, moderation" },
        { icon: "FaChartLine", title: "Measure and improve", text: "Evaluation, tracing, fine-tuning with LoRA" },
      ],
    },
    {
      kind: "map",
      title: "Course Map",
      subtitle: "Ten sessions – each has its own demo folder, named in the DEMO bar on every slide",
      rows: [
        { title: "Embeddings and Semantic Search", focus: "Meaning as numbers, similarity, search" },
        { title: "Working with Vector Databases", focus: "Chroma, CRUD, filters, FAISS, chunking" },
        { title: "Developing RAG Systems", focus: "Retrieve, augment, generate; PDFs, sources" },
        { title: "Advanced RAG", focus: "Hybrid search, re-ranking, agentic RAG" },
        { title: "LLM Apps with LangChain and LlamaIndex", focus: "Chains, structured output, memory" },
        { title: "Multimodal LLMs and Beyond", focus: "Vision, image generation, speech" },
        { title: "Building and Deploying GenAI Apps", focus: "FastAPI, Streamlit, Docker" },
        { title: "Securing LLM Applications", focus: "Injection, PII, moderation, red team" },
        { title: "Evaluating GenAI Applications", focus: "Test sets, LLM judge, RAGAS, tracing" },
        { title: "Fine-Tuning and PEFT", focus: "Training data, LoRA on a small model" },
      ],
    },
    {
      kind: "explainer",
      title: "One Example All Course Long",
      demo: "data/  (faq.csv, shop_policies.txt, shop_policies.pdf)",
      split: [1, 1.1],
      what: "Every demo helps the same online electronics shop answer its customers – so you can compare each new idea with the last one.",
      flow: [
        { icon: "FaUser", label: "Customer asks" },
        { icon: "FaMagnifyingGlass", label: "Find the facts" },
        { icon: "FaComment", label: "Answer" },
      ],
      whyTitle: "What the shop gives us",
      why: [
        "An FAQ: 48 questions with answers, in 7 categories.",
        "A policy: delivery, returns, refunds, warranty, payments.",
        "The same policy as a 2-page PDF.",
      ],
      exampleTitle: "Our customer: Asha Rao",
      trace:
`Order 102   Mouse, Rs 799, delivered 20 Nov 2026

Shop facts we will keep meeting:
  Mice:      return within 7 days,
             6-month warranty
  Keyboards: return within 10 days
  Refunds:   5-7 working days after inspection
  COD:       refunded by bank transfer (NEFT)
  Delivery:  free above Rs 999, else Rs 49`,
      terms: "Exercises use a second case: **WorldReads Library** (London, New York, Tokyo) – `data/library_*`.",
      takeaway: "One shop, one customer, ten sessions.",
    },
    {
      kind: "explainer",
      title: "Setting Up",
      demo: "Concept",
      split: [1, 1.15],
      what: "All demos run from the repository's Python environment and read their API keys from one .env file in the repository root.",
      flow: [
        { icon: "FaCodeBranch", label: "Clone the repo" },
        { icon: "FaBoxOpen", label: "Install packages" },
        { icon: "FaKey", label: "Add your key" },
      ],
      whyTitle: "Good to know",
      why: [
        "Only OPENAI_API_KEY is needed (for the LLM).",
        "Embeddings use free Hugging Face models – downloaded once.",
        "Session 7 also needs Docker Desktop.",
      ],
      exampleTitle: "Once, in a terminal",
      code:
`git clone https://github.com/atulkahatecdac/agenticai
cd agenticai
uv venv --python 3.12 --seed .venv
.venv\\Scripts\\activate          # macOS/Linux: source .venv/bin/activate
uv pip install -r requirements.txt

# .env (repository root)
OPENAI_API_KEY=sk-...

cd 16_PGP-Agentic/3_building_and_shipping_llm_applications
python 01_embeddings/01_1_first_embedding.py`,
      codeSize: 9,
      takeaway: "One environment, one .env, then run any demo.",
    },
  ],
};

// Big, dark text for the projector (see big_text.js). Delete this line to go back to the normal size.
module.exports = require("../big_text").bigText(module.exports);
