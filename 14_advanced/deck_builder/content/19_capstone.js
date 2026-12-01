const M = "19_capstone/";
const W = M + "warranty_returns/";

module.exports = {
  section: "Module 19 – Capstone Projects",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 19",
      title: "Capstone Projects",
      subtitle: "Three end-to-end applications that combine the course – each with its own README, slides and demo guide",
      goals: [
        { icon: "FaShieldHalved", title: "Insurance assistant", text: "Foundation: OpenAI Agents SDK, tools, RAG, MCP, HITL" },
        { icon: "FaLaptopCode", title: "IT helpdesk copilot", text: "Intermediate: fully local, LangGraph multi-agent" },
        { icon: "FaBoxOpen", title: "Warranty & returns assistant", text: "Advanced: hybrid RAG, MCP, FastAPI, monitoring" },
        { icon: "FaRoute", title: "Pick one and extend it", text: "every step is a separate, runnable script" },
      ],
      agenda: [
        "The three projects at a glance",
        "SecureLife Insurance Policy Assistant",
        "BrightPath IT Helpdesk Copilot",
        "ElectroMart Warranty & Returns Assistant",
        "Part 2: tests, load, security audit, deployment",
        "How to run them side by side",
      ],
    },
    {
      kind: "explainer",
      title: "Three Capstones at a Glance",
      demo: M + "README.md",
      split: [1, 1.6],
      what: "Three complete apps that bring the course together – easy, medium and hard. Pick one and extend it.",
      whyTitle: "Good to know",
      why: [
        "Run commands from the project's folder.",
        "Use the repo's .venv.",
        "Ports differ, so all three can run at once.",
      ],
      exampleTitle: "The three",
      right: [
        { type: "table", size: 9.5, widths: [1.45, 2.3, 1.05], head: ["Project", "Built with", "Ports"], rows: [
          ["**Insurance** (easy)", "OpenAI Agents SDK, RAG, MCP, guardrails, HITL, Flask", "8020, 5020"],
          ["**IT helpdesk** (medium)", "Fully local: Ollama, LangGraph multi-agent, 2 MCP servers, Flask", "5021"],
          ["**Warranty** (hard)", "LangGraph, hybrid RAG, MCP, FastAPI + Streamlit, Prometheus", "8019, 9096, 3001"],
        ] },
      ],
      takeaway: "Three levels – pick one and make it yours.",
    },
    {
      kind: "explainer",
      title: "SecureLife Insurance Assistant",
      demo: M + "insurance_assistant/  (1_generate_data.py → 10_app_flask.py)",
      what: "\"What is the coverage amount in my health insurance policy?\" – answered from a database, policy documents and an API.",
      flow: [
        { icon: "FaDatabase", label: "SQL: my policies" },
        { icon: "FaBook", label: "RAG: the wording" },
        { icon: "FaPlug", label: "API: live status" },
      ],
      why: [
        "One new idea per step, 2 → 10.",
        "Ends as one agent with 3 tools, in a Flask app.",
        "run_demo_questions.py checks 14 questions.",
      ],
      exampleTitle: "The steps",
      trace:
`2 plain chatbot     3 SQL tool
4 RAG               5 API + structured output
6 one agent, 3 tools
7 MCP               8 guardrails
9 human approves a claim
10 Flask app
Answer: "Your coverage is Rs 5,00,000,
         active till 31 Dec 2027."`,
      takeaway: "Database + documents + API, one agent.",
    },
    {
      kind: "explainer",
      title: "BrightPath IT Helpdesk Copilot",
      demo: M + "it_helpdesk/  (Ollama: qwen3:8b + nomic-embed-text, no API keys)",
      what: "Employees describe a problem; a team of local agents troubleshoots, unlocks accounts, grants access – or escalates. No API keys.",
      flow: [
        { icon: "FaBook", label: "Runbooks (RAG)" },
        { icon: "FaPlug", label: "Live tools (MCP)" },
        { icon: "FaUserTie", label: "Manager approves" },
      ],
      whyTitle: "The data forces judgement",
      why: [
        "VPN degraded → \"switch to Mumbai\", not a ticket.",
        "Jira down for all → say so; no duplicate ticket.",
        "Contractor wants AWS Production → policy says no.",
        "Tableau is restricted → the manager must approve.",
      ],
      exampleTitle: "Steps",
      trace:
`1-2  RAG over runbooks, with citations
3-4  MCP servers: helpdesk + identity
5    tool-calling agent
6    guardrails
7    multi-agent graph + human approval
8    Flask UI: employee + manager queue
9    evaluation with an LLM judge`,
      takeaway: "Documents and live tools together – all local.",
    },
    {
      kind: "explainer",
      title: "ElectroMart Warranty & Returns",
      demo: M + "warranty_returns/  (19_1_generate_sample_data.py → 19_9_run_test_tickets.py)",
      what: "\"My headphones stopped charging after 5 months – I want a refund\" → a decision with policy citations, and a drafted reply.",
      flow: [
        { icon: "FaFilter", label: "Triage" },
        { icon: "FaMagnifyingGlass", label: "Research" },
        { icon: "FaScaleBalanced", label: "Decide (rules)" },
        { icon: "FaPen", label: "Write, review" },
      ],
      whyTitle: "The key design choice",
      why: [
        "The LLM never decides the refund – rules do.",
        "So money decisions are repeatable.",
        "Big refunds and every rejection go to a person.",
      ],
      exampleTitle: "Inside",
      trace:
`hybrid RAG over 37 policy clauses
MCP servers: orders, notifications
Presidio + input rails + validators
FastAPI (SSE) + Streamlit UI
Prometheus + Grafana
OpenAI, or fully offline (--offline)`,
      takeaway: "Rules decide the money; the LLM writes the words.",
    },
    {
      kind: "explainer",
      title: "Part 2: Prove It, Then Ship It",
      demo: W + "README.md  →  Part 2",
      split: [1, 1.6],
      what: "Part 1 works on a laptop. Part 2 shows it works, is safe and is fast enough – then deploys it.",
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
    {
      kind: "explainer",
      title: "Tests That Found Real Bugs",
      demo: W + "19_10_integration_tests.py  ·  19_11_load_test.py --users 10",
      split: [1, 1.1],
      what: "Tests of the whole system, a load test, and a restart test – each found something the scorecard missed.",
      whyTitle: "What they found",
      why: [
        "**Restart lost paused tickets.** Fix: rebuild the list from checkpoints at startup.",
        "**10 at once crashed Chroma.** Fix: one shared client behind a lock.",
        "**1 s alone, ~7 s with 10.** One process does it all – noted in ADR 0003.",
      ],
      exampleTitle: "19_10 – the restart test",
      code:
`def test_paused_ticket_survives_an_api_restart(client):
    t = submit(client, "...ZenBook... refund.")
    assert t["status"] == "waiting_approval"
    api.TICKETS.clear()      # what a restart does
    assert api._recover_waiting_tickets() >= 1
    r = client.post(f"/tickets/{t['id']}/approve", ...)
    assert r.status_code == 200`,
      terms: "Load test, 10 customers: p50 7.0 s, p95 8.8 s, p99 9.5 s; ~90 tickets a minute, 0 errors.",
      takeaway: "Test it the way it will really run.",
    },
    {
      kind: "explainer",
      title: "The Security Audit",
      demo: W + "19_12_security_audit.py  (exit code 1 on any FAIL)",
      split: [1, 1.15],
      what: "Attack the running system the way an outsider would. A FAIL blocks the release; a WARN is a risk you decide to accept.",
      whyTitle: "Results",
      why: [
        "Injection, prompt leaks, PII, SQL injection: **PASS**.",
        "Approvals need a login: **PASS – after the fix**.",
        "Docs, /metrics, rate limit, default key: **WARN**.",
      ],
      exampleTitle: "Found by this audit",
      code:
`# before: anyone could approve a Rs 65,000 refund
# after (19_7_api.py):
def require_approver(
        x_approver_key: str | None = Header(None)):
    if x_approver_key != APPROVER_KEY:
        raise HTTPException(401, "Approver key ...")

@app.post("/tickets/{ticket_id}/approve",
    dependencies=[Depends(require_approver)])`,
      terms: "A shared key is a stop-gap: production uses single sign-on and records who approved (ADR 0002).",
      takeaway: "Attack it yourself before anyone else does.",
    },
    {
      kind: "explainer",
      title: "Containers, Gates and Decision Records",
      demo: W + "deploy/  ·  docker compose -f deploy/docker-compose.yml up -d --build",
      split: [1, 1.1],
      what: "The same system as four containers. A release only goes out if every check passes.",
      flow: [
        { icon: "FaVial", label: "Tests + audit" },
        { icon: "FaUserCheck", label: "Approve" },
        { icon: "FaCloud", label: "Cloud Run" },
      ],
      whyTitle: "Three decisions (ADRs)",
      why: [
        "0001: refunds decided by rules, not the LLM.",
        "0002: humans approve big refunds.",
        "0003: SQLite checkpoints, one instance – for now.",
      ],
      exampleTitle: "Four containers",
      trace:
`api         8019  python 19_7_api.py
ui          8519  streamlit run 19_8
prometheus  9096  scrapes api:8019
grafana     3001  the Part 1 dashboard

A ticket waiting for approval was still
waiting after docker restart.`,
      terms: "**ADR** = architecture decision record: a short note of what was decided and why.",
      takeaway: "Every gate must pass before anything ships.",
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
        { tag: "19", title: "Capstones", text: "Three complete applications" },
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
