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
        { icon: "FaMagnifyingGlassChart", title: "Trace one run in detail", text: "OpenTelemetry spans and attributes; Jaeger waterfalls" },
        { icon: "FaChartLine", title: "Watch behaviour over time", text: "Prometheus metrics and Grafana dashboards" },
        { icon: "FaBullseye", title: "Set reliability targets", text: "SLA, SLO and SLI; LLM-specific observability" },
        { icon: "FaSliders", title: "Fine-tune efficiently", text: "when to fine-tune; LoRA, QLoRA, PEFT, RLHF and DPO" },
      ],
      agenda: [
        "OpenTelemetry for a LangGraph agent",
        "Jaeger and the trace waterfall",
        "Prometheus, Grafana, PromQL and alerts",
        "SLA, SLO and SLI",
        "Embedding drift; Arize Phoenix tracing",
        "Cost per run and budgets per user",
        "Prompting vs fine-tuning; data from traces",
        "LoRA, QLoRA and PEFT",
        "RLHF and DPO",
      ],
    },
    {
      kind: "explainer",
      title: "Tracing an Agent with OpenTelemetry",
      demo: M + "17_1_opentelemetry_langgraph.py",
      split: [1, 1.3],
      what: "OpenTelemetry is the open standard for recording what a program did. Wrap each step in a \"span\" and attach facts to it.",
      flow: [
        { icon: "FaRoute", label: "Trace: one run" },
        { icon: "FaRulerHorizontal", label: "Span: one step" },
        { icon: "FaTag", label: "Attribute: a fact" },
      ],
      why: [
        "**Trace:** one whole run of the agent.",
        "**Span:** one step – a node, an LLM call.",
        "**Attribute:** model, tokens, intent, cache hit…",
      ],
      exampleTitle: "Wrapping a node (condensed)",
      code:
`provider = TracerProvider()
provider.add_span_processor(
    SimpleSpanProcessor(ConsoleSpanExporter()))
tracer = provider.get_tracer("my-langgraph-agent")

def classify_intent(state):
    with tracer.start_as_current_span("classify_intent") as span:
        result = llm.invoke(...)
        span.set_attribute("gen_ai.request.model", "gpt-4o-mini")
        span.set_attribute("securelife.intent", result.intent)
        return {"intent": result.intent}

with tracer.start_as_current_span("support_turn"):   # root
    app.invoke(initial_state)`,
      codeSize: 8.5,
      terms: "No spans? Check for **OTEL_SDK_DISABLED=true** – other tools often set it.",
    },
    {
      kind: "explainer",
      title: "Seeing the Trace in Jaeger",
      demo: M + "17_2_jaeger_trace_waterfall.py",
      what: "Send the same spans to Jaeger and see the whole run as a timeline: what ran, in what order, for how long.",
      flow: [
        { icon: "FaDiagramProject", label: "Agent" },
        { icon: "FaPaperPlane", label: "Send (port 4318)" },
        { icon: "FaChartGantt", label: "Jaeger (16686)" },
      ],
      whyTitle: "Steps",
      why: [
        "Start Jaeger in Docker (right).",
        "Run the script.",
        "Open localhost:16686 → service: securelife-insurance-agent → Find traces.",
      ],
      exampleTitle: "Start Jaeger",
      code:
`docker run -d --name jaeger --rm ^
  -p 16686:16686 -p 4317:4317 -p 4318:4318 ^
  jaegertracing/all-in-one:latest`,
      terms: "The spans travel over **OTLP**, OpenTelemetry's own protocol.",
      takeaway: "A waterfall shows the slow step at a glance.",
    },
    {
      kind: "explainer",
      title: "Watching Numbers over Time",
      demo: M + "17_3_prometheus_metrics_agent.py + monitoring/",
      split: [1, 1.1],
      what: "A trace looks at one run. Metrics count things across all runs – requests, errors, tokens, time – and chart them.",
      flow: [
        { icon: "FaRobot", label: "Agent :8000" },
        { icon: "FaDatabase", label: "Prometheus :9095" },
        { icon: "FaChartLine", label: "Grafana :3000" },
      ],
      why: [
        "Prometheus collects the numbers every few seconds.",
        "Grafana draws dashboards from them.",
        "Port 9095, not 9090 – avoids a clash with Langfuse's MinIO.",
      ],
      exampleTitle: "What the agent counts",
      code:
`REQUESTS_TOTAL        = Counter(...)
NODE_DURATION_SECONDS = Histogram(...)
NODE_ERRORS_TOTAL     = Counter(...)
LLM_TOKENS_TOTAL      = Counter(...)
TURN_DURATION_SECONDS = Histogram(...)

start_http_server(8000)   # serves /metrics`,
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
      securelife_agent_turn_duration_seconds_bucket[5m]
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
      demo: M + "17_5_embedding_drift.py   (no LLM, no API key)",
      split: [1, 1.05],
      what: "Nothing errors and it's fast – but users have started asking about something your knowledge base doesn't cover.",
      left: [
        { type: "image", src: "embedding_drift.png", alt: "This week's queries form a new cluster with no knowledge-base points near it" },
      ],
      exampleTitle: "Three checks this week",
      trace:
`1. Average moved?  0.284 vs 0.248 by
                   chance -> DRIFT
2. Unanswered?     no good KB match:
                   9% -> 45%
3. New topic?      8 queries, all about
                   the new EV charger`,
      terms: "This is **embedding drift**. Only 8 of 22 queries changed, so checks 2 and 3 – which look at each query – name the new topic.",
      takeaway: "Watch what users ask, not just whether it works.",
    },
    {
      kind: "explainer",
      title: "Phoenix: Tracing in One Line",
      demo: M + "17_6_phoenix_tracing.py  (own venv: 17_6_requirements.txt)",
      split: [1, 1.2],
      what: "Phoenix already knows what an LLM call, a prompt and a retriever are. One line, and every LangChain step is traced.",
      flow: [
        { icon: "FaTerminal", label: "phoenix serve" },
        { icon: "FaWandMagicSparkles", label: "register()" },
        { icon: "FaEye", label: "localhost:6006" },
      ],
      why: [
        "17_1: you write the spans. Here: they come for free.",
        "Shows prompt text, tokens and retrieved documents.",
        "Needs its own venv (newer OpenTelemetry).",
      ],
      exampleTitle: "17_6 (condensed)",
      code:
`from phoenix.otel import register

register(endpoint="http://localhost:6006/v1/traces",
         project_name="helpdesk-rag",
         auto_instrument=True)     # finds LangChain itself

chain = ({"context": faq_retriever, "question": ...}
         | prompt | ChatOpenAI(model="gpt-4o-mini"))
chain.invoke("Can I pay with UPI?")   # traced`,
      takeaway: "One register() call traces the whole chain.",
    },
    {
      kind: "explainer",
      title: "Cost per Call, Budget per User",
      demo: M + "17_7_cost_tracking_token_budget.py",
      split: [1, 1.25],
      what: "Every LLM reply says how many tokens it used. One callback can turn that into money, add it up per user, and stop at the limit.",
      flow: [
        { icon: "FaCoins", label: "Price each call" },
        { icon: "FaBell", label: "Warn at 80%" },
        { icon: "FaBan", label: "Refuse at 100%" },
      ],
      why: [
        "Check the budget **before** calling the LLM.",
        "Demo: the free user hits 80% on call 1, refused on calls 2–3.",
        "The pro user is unaffected.",
      ],
      exampleTitle: "17_7 (condensed)",
      code:
`class CostTracker(BaseCallbackHandler):
    def on_llm_end(self, response, *, run_id, **kw):
        u = response.generations[0][0].message.usage_metadata
        cost = (u["input_tokens"] * 0.15
                + u["output_tokens"] * 0.60) / 1e6
        self.spent[user] += cost        # + alert at 80%

def ask(user, plan, question):
    tracker.check(user, plan)           # BEFORE the call
    meta = {"user": user, "plan": plan}
    return llm.invoke(question, config={"metadata": meta})`,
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
      demo: M + "17_8_finetuning_dataset_from_traces.py",
      split: [1, 1.15],
      what: "Your traced runs are real questions with real answers. The well-rated ones make good fine-tuning data – once cleaned.",
      flow: [
        { icon: "FaThumbsUp", label: "Keep good" },
        { icon: "FaEyeSlash", label: "Hide PII" },
        { icon: "FaFileExport", label: "Write JSONL" },
      ],
      why: [
        "**Keep:** thumbs-up, no error. **Dedupe:** drop repeats.",
        "**Scrub:** phones, emails, cards → <PHONE>…",
        "**Split** 80/20 – never train on the test set.",
      ],
      exampleTitle: "One line of training data",
      code:
`{"messages": [
  {"role": "system", "content": "You are the support
      assistant for an online store..."},
  {"role": "user", "content": "My refund hasn't come.
      Call me on <PHONE> or mail <EMAIL>"},
  {"role": "assistant", "content": "I'm sorry about
      the delay, Priya. Refunds reach your account..."}]}`,
      terms: "Sample run: 16 traces → 12 kept → 9 train, 3 test. Real projects start at a few hundred.",
      takeaway: "Good production answers become training data.",
    },
    {
      kind: "explainer",
      title: "LoRA: Fine-Tuning Cheaply",
      demo: M + "17_4_lora_sentiment_finetuning.py",
      split: [1, 1.15],
      what: "Instead of changing all of a model's weights, freeze them and train two thin extra matrices beside them.",
      flow: [
        { icon: "FaLock", label: "Freeze weights" },
        { icon: "FaPlus", label: "Add small B·A" },
        { icon: "FaBolt", label: "Train only those" },
      ],
      why: [
        "A 4096×4096 layer: 16.8M weights.",
        "LoRA, rank 8: 65,536 – about 0.4%.",
        "Merge B·A in afterwards – no extra delay.",
      ],
      exampleTitle: "17_4 – LoRA on DistilBERT",
      code:
`lora_config = LoraConfig(
    task_type=TaskType.SEQ_CLS,
    r=8,
    lora_alpha=16,
    lora_dropout=0.1,
    target_modules=["q_lin", "v_lin"],
    modules_to_save=["pre_classifier", "classifier"])

lora_model = get_peft_model(base_model, lora_config)
lora_model.print_trainable_parameters()`,
      terms: "**PEFT** (parameter-efficient fine-tuning) is both the idea and the Hugging Face library.",
      takeaway: "Train 0.4% of the weights, get most of the benefit.",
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
    {
      kind: "summary",
      title: "Module 17 Summary",
      subtitle: "What you built",
      built: [
        { tag: "17_1", title: "Traces", text: "OpenTelemetry spans, a Jaeger waterfall, Phoenix" },
        { tag: "17_3", title: "Metrics and alerts", text: "Prometheus, Grafana, four alert rules" },
        { tag: "17_5", title: "Drift checks", text: "A new topic found by its embeddings" },
        { tag: "17_7", title: "A cost guard", text: "Per-user budgets, alerts and refusals" },
        { tag: "17_8", title: "Training data", text: "Clean JSONL from rated production traces" },
        { tag: "17_4", title: "A LoRA adapter", text: "Sentiment fine-tuning with PEFT" },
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
