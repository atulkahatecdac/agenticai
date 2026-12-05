const M = "19_capstone/";
const W = M + "warranty_returns/";

module.exports = {
  section: "Module 19 – Capstone Projects",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 19",
      title: "Capstone Projects",
      subtitle: "Build one complete agent in small steps – then, if you want more, go further with a bigger project",
      goals: [
        { icon: "FaBoxOpen", title: "ShopAssist", text: "a support agent: tools, MCP, a human check, an API, Docker" },
        { icon: "FaFileLines", title: "DocAssist", text: "agentic RAG over PDFs, memory, three containers on a cloud VM" },
        { icon: "FaRoute", title: "Bigger projects (optional)", text: "insurance, IT helpdesk, warranty & returns" },
        { icon: "FaVial", title: "Prove it, then ship it", text: "tests, a load test, a security audit" },
      ],
      agenda: [
        "Pick your capstone",
        "ShopAssist, step by step",
        "DocAssist, step by step",
        "Bigger projects (optional)",
        "Part 2: tests, load, security, deployment",
        "Exercise: the library capstone",
      ],
    },
    {
      kind: "explainer",
      title: "Pick Your Capstone",
      demo: M + "README.md",
      split: [1, 1.6],
      what: "Two capstones are built in small steps, one idea per file – start with one of them. The bigger ones are for those who want more.",
      whyTitle: "Good to know",
      why: [
        "Run commands from the project's folder.",
        "Each project has its own README and slides.",
        "Ports differ, so they can run side by side.",
      ],
      exampleTitle: "The capstones",
      right: [
        { type: "table", size: 9.5, widths: [1.5, 2.4, 0.9], head: ["Project", "Built with", "Level"], rows: [
          ["**ShopAssist**", "Anthropic SDK, tools, MCP, FastAPI, Docker", "Main"],
          ["**DocAssist**", "OpenAI, pgvector RAG, memory, Docker Compose, EC2", "Main"],
          ["Insurance assistant", "OpenAI Agents SDK, RAG, MCP, guardrails, Flask", "Optional"],
          ["IT helpdesk copilot", "Fully local: Ollama, LangGraph multi-agent", "Optional"],
          ["Warranty & returns", "LangGraph, hybrid RAG, MCP, monitoring, CI/CD", "Optional"],
        ] },
      ],
      takeaway: "Small steps first; bigger projects when you're ready.",
    },
    {
      kind: "explainer",
      title: "ShopAssist, Step by Step",
      demo: M + "shopassist/  ·  01a_first_request.py → 14c_escalation.py  (own slides: shopassist.pptx)",
      split: [1, 1.2],
      what: "A shop support agent, built with the Anthropic SDK in small numbered steps – from one request to a containerised service.",
      flow: [
        { icon: "FaComment", label: "Prompt" },
        { icon: "FaWrench", label: "Tools + MCP" },
        { icon: "FaServer", label: "API + Docker" },
      ],
      whyTitle: "How it grows",
      why: [
        "Each file adds one idea to the last.",
        "Evaluate early (04a), and again for the agent (10a).",
        "A human confirms a return before it happens (09a).",
      ],
      exampleTitle: "The steps",
      trace:
`01-02  first request, a conversation, rules
03-04  call it from code; evaluate the answers
05-06  tools; structured output
07     the agentic loop
08     your own MCP server, client and agent
09     a human confirms the return
10     evaluate the agent
11-12  two MCP servers; MCP over SQLite
13     FastAPI + a web page
14     prompt caching, streaming, escalation
Docker: port 8023`,
      takeaway: "One small step at a time – each one runs.",
    },
    {
      kind: "explainer",
      title: "DocAssist, Step by Step",
      demo: M + "docassist/  ·  01a_embeddings.py → docker compose up  (own slides: docassist.pptx)",
      split: [1, 1.2],
      what: "Upload PDFs and ask; an agent decides when to search them. Memory in Postgres; three containers on a cloud VM.",
      flow: [
        { icon: "FaFilePdf", label: "PDFs → pgvector" },
        { icon: "FaRobot", label: "Agentic RAG" },
        { icon: "FaCloud", label: "3 containers, a VM" },
      ],
      whyTitle: "What it teaches",
      why: [
        "Search is a tool: the model decides when to use it.",
        "The last 10 messages are remembered, even after a restart.",
        "Keys in .env – never in the code or the image.",
      ],
      exampleTitle: "The steps",
      trace:
`01a  text -> 1536 numbers (embeddings)
02a  store and search them in Postgres
02b  read the PDFs: chunk, embed, store
03a  plain RAG - even "Hi" triggers a search
04a  agentic RAG - the model decides
05a  memory in a messages table
backend/   FastAPI: upload, chat, history
frontend/  Streamlit
docker-compose.yml  three containers
README     deploy on EC2 -> :8522`,
      takeaway: "From embeddings to a deployed agent, one step at a time.",
    },
    {
      kind: "explainer",
      title: "Bigger Projects (Optional)",
      demo: M + "insurance_assistant/  ·  it_helpdesk/  ·  warranty_returns/",
      split: [1, 1.6],
      what: "Three larger, complete applications. Read one end to end, run it, then change one part – a new tool, a new rule, a new data source.",
      whyTitle: "Worth a look for",
      why: [
        "**Insurance:** one agent over SQL, documents and an API.",
        "**IT helpdesk:** everything local – no API keys.",
        "**Warranty:** rules decide the money; the LLM writes the words.",
      ],
      exampleTitle: "At a glance",
      right: [
        { type: "table", size: 9.5, widths: [1.35, 2.45, 1.0], head: ["Project", "Highlights", "Ports"], rows: [
          ["Insurance", "10 steps, guardrails, a human approves claims, Flask", "8020, 5020"],
          ["IT helpdesk", "Ollama, LangGraph team, 2 MCP servers, LLM judge", "5021"],
          ["Warranty", "Hybrid RAG, MCP, FastAPI + Streamlit, Prometheus", "8019, 9096, 3001"],
        ] },
      ],
      takeaway: "Read one, run it, change one thing.",
    },
    {
      kind: "explainer",
      title: "Part 2: Prove It, Then Ship It",
      demo: W + "README.md  →  Part 2",
      split: [1, 1.6],
      what: "The warranty project's Part 2: show the system works, is safe and is fast enough – then deploy it. The same checks suit any capstone.",
      whyTitle: "Why bother?",
      why: [
        "These steps found three real bugs.",
        "In a system that already passed its 20-ticket scorecard.",
      ],
      exampleTitle: "Five steps",
      right: [
        { type: "table", size: 9.5, widths: [1.55, 2.2, 1.15], head: ["Step", "Proves", "Result"], rows: [
          ["19_10 tests", "All parts work together", "10 passed"],
          ["19_11 load test", "Fast enough with 10 at once", "0 errors, p95 ≈ 9 s"],
          ["19_12 audit", "Safe against attacks", "8 pass, 4 warn"],
          ["deploy/", "Runs as containers + CI/CD", "Healthy"],
          ["docs/", "Decisions written down", "3 ADRs"],
        ] },
      ],
      takeaway: "Test it, load it, attack it – then ship it.",
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: The Library Capstone",
      demo: "19_capstone/exercise_library_capstone.md   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. RAG over the rules and FAQ, tools over library.db.", "2. Renewals that follow the rules; waivers to a human.", "3. Privacy guardrail, an evaluation set, a FastAPI + UI.", "4. Docker Compose; MCP and metrics as extras."],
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
      title: "Course Summary",
      subtitle: "From a Python environment to production agents",
      built: [
        { tag: "01–04", title: "Foundations", text: "Python tooling, APIs, LLMs, prompting, embeddings" },
        { tag: "05–09", title: "Frameworks", text: "LangChain, LangGraph, LangSmith" },
        { tag: "10–15", title: "Agent systems", text: "MCP, deep agents, CrewAI, agentic RAG, n8n" },
        { tag: "16–18", title: "Production", text: "Guardrails, monitoring, fine-tuning, Docker" },
        { tag: "19", title: "Capstones", text: "ShopAssist and DocAssist, step by step" },
      ],
      takeaways: [
        "Start simple: an LLM, a tool, a loop",
        "Add state, memory and retrieval only when needed",
        "Standardise tool access with MCP",
        "Measure everything – traces, metrics, evaluations",
        "Guard inputs, outputs and actions; keep humans in the loop",
      ],
      next: "Thank you! Keep building – the code is at github.com/atulkahatecdac/agenticai",
    },
  ],
};
