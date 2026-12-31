const M = "17_Monitoring_Evaluation_and_Fine_Tuning/";

module.exports = {
  section: "Module 17 – Monitoring, Evaluation and Fine-Tuning",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 17",
      title: "Monitoring, Evaluation and Fine-Tuning",
      subtitle: "Watch an agent in detail and over time – and, when prompting isn't enough, change the model itself",
      goals: [
        { icon: "FaMagnifyingGlassChart", title: "Trace one run in detail", text: "OpenTelemetry spans, viewed in Jaeger" },
        { icon: "FaChartLine", title: "Watch behaviour over time", text: "Prometheus metrics and Grafana dashboards" },
        { icon: "FaBullseye", title: "Set reliability targets", text: "SLA, SLO and SLI; LLM-specific observability" },
        { icon: "FaSliders", title: "Fine-tune efficiently", text: "when to fine-tune; LoRA, QLoRA, PEFT, RLHF and DPO" },
      ],
      agenda: [
        "Tracing an agent: OpenTelemetry and Jaeger",
        "Prometheus, Grafana, PromQL and alerts",
        "SLA, SLO and SLI",
        "Embedding drift",
        "Cost per run and budgets per user",
        "Prompting vs fine-tuning; data from traces",
        "LoRA, QLoRA and PEFT",
        "RLHF and DPO",
      ],
    },
    {
      kind: "explainer",
      title: "Tracing an Agent with OpenTelemetry",
      demo: M + "17_1_tracing_with_jaeger.py",
      split: [1, 1.3],
      what: "Wrap each step of the graph in a \"span\" – a timed box – and attach a few facts to it. One whole run is a \"trace\".",
      flow: [
        { icon: "FaRoute", label: "Trace: one run" },
        { icon: "FaRulerHorizontal", label: "Span: one step" },
        { icon: "FaTag", label: "Attribute: a fact" },
      ],
      why: [
        "See which step was slow.",
        "See which step used the tokens.",
        "Our run: support_turn → classify, answer.",
      ],
      exampleTitle: "17_1 (node 1)",
      code:
`def classify(state):
    with tracer.start_as_current_span("classify") as span:
        reply = llm.invoke(
            "Reply with one word - refund, warranty, "
            "delivery or other: " + state["question"])
        topic = reply.content.strip().lower()
        span.set_attribute("topic", topic)
        span.set_attribute(
            "tokens", reply.usage_metadata["total_tokens"])
        return {"topic": topic}`,
      terms: "Our run (\"How long is the warranty on a mouse?\"): **classify** 1155 ms {topic: warranty, tokens: 30}, **answer** 1030 ms {tokens: 165}.",
      takeaway: "Trace = a run, span = a step, attribute = a fact.",
    },
    {
      kind: "explainer",
      title: "Seeing the Trace in Jaeger",
      demo: M + "17_1_tracing_with_jaeger.py",
      what: "The same script also sends its spans to Jaeger, which draws the run as a timeline: what ran, in what order, for how long.",
      flow: [
        { icon: "FaDiagramProject", label: "Agent" },
        { icon: "FaPaperPlane", label: "Send (port 4318)" },
        { icon: "FaChartGantt", label: "Jaeger (16686)" },
      ],
      whyTitle: "Steps",
      why: [
        "Start Jaeger in Docker (right).",
        "Run 17_1.",
        "Open localhost:16686 → service shop-support-agent → Find Traces.",
      ],
      exampleTitle: "Start Jaeger",
      code:
`docker run -d --name jaeger --rm ^
  -p 16686:16686 -p 4318:4318 ^
  jaegertracing/all-in-one:latest`,
      terms: "Tested: Jaeger received all three spans. They travel over **OTLP**, OpenTelemetry's own format.",
      takeaway: "A timeline shows the slow step at a glance.",
    },
    {
      kind: "explainer",
      title: "Watching Numbers over Time",
      demo: M + "17_2_prometheus_metrics_agent.py + monitoring/",
      split: [1, 1.15],
      what: "A trace looks at one run. Metrics count things across all runs – questions, errors, tokens, time – and Grafana charts them.",
      flow: [
        { icon: "FaRobot", label: "Agent :8000" },
        { icon: "FaDatabase", label: "Prometheus :9095" },
        { icon: "FaChartLine", label: "Grafana :3000" },
      ],
      whyTitle: "Run it",
      why: [
        "cd monitoring, then docker compose up -d.",
        "Run 17_2: 24 questions, one every 5 seconds.",
        "Grafana → Dashboards → Shop Support Agent.",
      ],
      exampleTitle: "What the agent counts",
      code:
`REQUESTS = Counter("shop_agent_requests_total", ...)
NODE_TIME = Histogram(
    "shop_agent_node_duration_seconds", ...)
NODE_ERRORS = Counter("shop_agent_node_errors_total", ...)
TOKENS = Counter("shop_agent_llm_tokens_total", ...)
TURN_TIME = Histogram(
    "shop_agent_turn_duration_seconds", ...)

start_http_server(8000)   # serves /metrics`,
      codeSize: 8.5,
      terms: "A **Counter** only goes up; a **Histogram** records how long things took.",
      takeaway: "Traces: one run in detail. Metrics: all runs over time.",
    },
    {
      kind: "explainer",
      title: "Asking Questions and Raising Alerts",
      demo: M + "monitoring/prometheus/alert_rules.yml  →  :9095/alerts",
      split: [1, 1.2],
      what: "Every chart is a query. An alert is a query that only returns something when things are bad – for a while.",
      whyTitle: "Our four alerts",
      why: [
        "Slow: p95 turn time over 8 s.",
        "Errors over 5%.",
        "Tokens burning above budget.",
        "Agent down. → Real setups send these to Slack.",
      ],
      exampleTitle: "The \"slow\" alert",
      code:
`- alert: AgentTurnLatencyHigh
  expr: |
    histogram_quantile(0.95, sum by (le) (rate(
      shop_agent_turn_duration_seconds_bucket[5m]
    ))) > 8
  for: 2m          # must stay bad for 2 minutes
  labels: { severity: warning }
  annotations:
    summary: "p95 is {{ $value }}s (SLO 8s)"`,
      terms: "The query language is **PromQL**: **rate()** turns a counter into a speed; **histogram_quantile()** gives a percentile.",
      takeaway: "An alert is a query that should return nothing.",
    },
    {
      kind: "explainer",
      title: "Reliability Targets",
      demo: "Concept",
      split: [1, 1.2],
      what: "\"Did the API return 200?\" isn't enough. Set clear targets for how reliable – and how good – the agent must be.",
      whyTitle: "LLM-aware tools",
      why: [
        "**Arize AI:** a paid platform for ML and LLM apps.",
        "**Phoenix:** Arize's open-source tracing and evals.",
      ],
      exampleTitle: "Three words",
      right: [
        { type: "table", size: 10, widths: [1.35, 1.75, 1.6], head: ["Word", "Means", "Example"], rows: [
          ["SLA", "Promise to the customer", "≥ 99.9% up"],
          ["SLO", "Stricter internal target", "≥ 99.95% OK"],
          ["SLI", "What you actually measured", "99.92% this month"],
        ] },
      ],
      terms: "Here the SLI missed the SLO but not the SLA – an early warning, before a promise is broken.",
      takeaway: "Aim internally higher than you promise.",
    },
    {
      kind: "explainer",
      title: "Noticing When Users Ask New Things",
      demo: M + "17_3_embedding_drift.py   (no LLM, no API key)",
      split: [1, 1.05],
      what: "Nothing errors and it's fast – but users have started asking about something the knowledge base doesn't cover.",
      left: [
        { type: "image", src: "embedding_drift.png", alt: "This week's queries form a new cluster with no knowledge-base points near it" },
      ],
      exampleTitle: "Two checks (our run)",
      trace:
`1. No good knowledge-base match:
     last month   0%
     this week   50%
2. Which ones?
     0.24 how do I install the EV wall
          charger at home
     0.16 what does the red light on the
          EV charger mean   ... (8 in all)`,
      terms: "This is **embedding drift**: the meaning of the traffic has moved.",
      takeaway: "Watch what users ask, not just whether it works.",
    },

    {
      kind: "explainer",
      title: "Cost per Call, Budget per User",
      demo: M + "17_4_cost_budget.py",
      split: [1, 1.25],
      what: "Every reply says how many tokens it used. A callback turns that into money, per user; once the budget is gone, we refuse.",
      flow: [
        { icon: "FaCoins", label: "Price each call" },
        { icon: "FaBell", label: "Warn at 80%" },
        { icon: "FaBan", label: "Refuse at 100%" },
      ],
      whyTitle: "Our run",
      why: [
        "ravi (free) passes 80% on his first call: ALERT.",
        "His third call is REFUSED – it never reaches the LLM.",
        "asha (pro) is unaffected: $0.000173.",
      ],
      exampleTitle: "17_4 (the core)",
      code:
`class CostTracker(BaseCallbackHandler):
    def on_llm_end(self, response, **kwargs):
        message = response.generations[0][0].message
        usage = message.usage_metadata
        cost = (usage["input_tokens"] * PRICE_IN
                + usage["output_tokens"] * PRICE_OUT
                ) / 1_000_000
        spent[self.user] += cost

def ask(user, plan, question):
    if spent[user] >= BUDGET[plan]:          # check FIRST
        return "REFUSED"
    return llm.invoke(question, config={"metadata":
                      {"user": user, "plan": plan}})`,
      codeSize: 8.5,
      takeaway: "Price every call; stop before the limit, not after.",
    },

    // ---------------------------------------------------------------- fine-tuning
    {
      kind: "explainer",
      title: "Prompting or Fine-Tuning?",
      demo: "Concept",
      what: "Prompting guides a model as it is. Fine-tuning trains it further on your own examples. Try prompting first.",
      flow: [
        { icon: "FaComment", label: "Prompt / RAG" },
        { icon: "FaGraduationCap", label: "Fine-tune" },
      ],
      whyTitle: "Pick by asking",
      why: [
        "Facts that change? → **RAG**.",
        "Same style or task every time? → **fine-tune**.",
        "Prompts are cheap to change; fine-tuning isn't.",
      ],
      exampleTitle: "Two examples",
      trace:
`"Use our new refund policy"
  -> RAG: retrieve the policy

"Label complaints with OUR 14 categories,
 every time, in our format"
  -> fine-tune on a few hundred examples`,
      takeaway: "Retrieve changing facts; fine-tune stable behaviour.",
    },
    {
      kind: "explainer",
      title: "From Traces to Training Data",
      demo: M + "17_5_finetuning_dataset_from_traces.py",
      split: [1, 1.15],
      what: "Traced conversations are real questions with real answers. The ones users liked make good fine-tuning data – once cleaned.",
      flow: [
        { icon: "FaThumbsUp", label: "Keep liked" },
        { icon: "FaEyeSlash", label: "Hide personal data" },
        { icon: "FaFileExport", label: "Write JSONL" },
      ],
      why: [
        "Drop failed runs, unliked answers and repeats.",
        "Emails, phones, cards → <EMAIL>, <PHONE>, <CARD>.",
        "Split 80/20 – never train on the test set.",
      ],
      exampleTitle: "One line of training data",
      code:
`{"messages": [
  {"role": "system", "content": "You are the support
      assistant for an online store..."},
  {"role": "user", "content": "How do I delete my
      account?"},
  {"role": "assistant", "content": "Go to Account >
      Settings > Delete account..."}]}`,
      terms: "Our run: 16 traces → 12 kept → 9 train, 3 test. Real projects start at a few hundred.",
      takeaway: "Good production answers become training data.",
    },
    {
      kind: "explainer",
      title: "LoRA: Fine-Tuning Cheaply",
      demo: M + "17_6_lora_finetuning.py   (CPU, about 1 minute, no API key)",
      split: [1, 1.15],
      what: "Freeze the model's weights and train only small extra parts beside them. Here: DistilBERT learns to label sentences negative, neutral or positive.",
      whyTitle: "Our run",
      why: [
        "Trained 740,355 of 67.7M weights – 1.1%.",
        "Before: all three test sentences called \"positive\".",
        "After: positive, negative, neutral – all correct.",
        "Saved adapter: a few MB, not the whole model.",
      ],
      exampleTitle: "17_6 – the LoRA part",
      code:
`lora_config = LoraConfig(
    task_type=TaskType.SEQ_CLS,
    r=8,             # size of the small parts
    lora_alpha=16,
    # which layers get them
    target_modules=["q_lin", "v_lin"],
)
model = get_peft_model(model, lora_config)
model.print_trainable_parameters()`,
      terms: "**PEFT** (parameter-efficient fine-tuning) is the idea and the Hugging Face library.",
      takeaway: "Train about 1% of the weights, get most of the benefit.",
    },
    {
      kind: "explainer",
      title: "QLoRA: Even Smaller",
      demo: "Concept",
      what: "Store the frozen model with fewer bits per number, and train only the small LoRA parts. A big model then fits on one ordinary GPU.",
      flow: [
        { icon: "FaCompress", label: "Fewer bits" },
        { icon: "FaPlus", label: "+ LoRA" },
        { icon: "FaMicrochip", label: "One GPU" },
      ],
      why: [
        "Fewer bits per weight → less memory.",
        "LoRA → fewer weights to train.",
        "Together: fine-tune a 7B model on a gaming GPU.",
      ],
      exampleTitle: "A 7B model needs about",
      trace:
`32-bit  28 GB
16-bit  14 GB
 8-bit   7 GB
 4-bit   3.5 GB`,
      terms: "Storing with fewer bits is called **quantisation**.",
      takeaway: "Shrink the model, train the small parts.",
    },
    { kind: "image", src: "rlhf_vs_dpo.png", alt: "RLHF trains a reward model then uses RL; DPO trains directly on preference pairs", demo: "Concept" },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Watch the Library Assistant",
      demo: "17_Monitoring_Evaluation_and_Fine_Tuning/17_7_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. OpenTelemetry spans with member_card and tokens_used.", "2. Prometheus: questions per topic, answer time.", "3. Drift: a new topic (study rooms) appears this week.", "4. A $1-a-day budget that stops politely."],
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
      title: "Module 17 Summary",
      subtitle: "What you built",
      built: [
        { tag: "17_1", title: "Traces", text: "OpenTelemetry spans, viewed in Jaeger" },
        { tag: "17_2", title: "Metrics and alerts", text: "Prometheus, Grafana, four alert rules" },
        { tag: "17_3", title: "Drift checks", text: "A new topic found by its embeddings" },
        { tag: "17_4", title: "A cost guard", text: "Per-user budgets, alerts and refusals" },
        { tag: "17_5", title: "Training data", text: "Clean JSONL from rated production traces" },
        { tag: "17_6", title: "A LoRA adapter", text: "Sentiment fine-tuning with PEFT" },
      ],
      takeaways: [
        "Traces explain one run; metrics show trends",
        "Monitor answer quality, not just uptime",
        "Set SLOs tighter than your SLAs",
        "Retrieve changing facts; fine-tune stable behaviour",
        "LoRA and QLoRA make fine-tuning affordable",
      ],
      next: "Module 18: Dockerizing and Deploying AI Agents",
    },
  ],
};
