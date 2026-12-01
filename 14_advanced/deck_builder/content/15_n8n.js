const M = "15_n8n/";

module.exports = {
  section: "Module 15 – Low-Code AI Automation with n8n",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 15",
      title: "Low-Code AI Automation with n8n",
      subtitle: "Three hours, seven workflows: from a web form to an AI support desk that handles its own failures",
      goals: [
        { icon: "FaWpforms", title: "Build a no-code app", text: "forms, a sheet as the database, business rules" },
        { icon: "FaPlug", title: "Call and publish APIs", text: "webhooks, HTTP requests, JSON responses" },
        { icon: "FaRobot", title: "Put an LLM inside a workflow", text: "classify, extract and write – with structured output" },
        { icon: "FaShieldHalved", title: "Run it reliably", text: "test vs production, error workflows, backups" },
      ],
      agenda: [
        "n8n in five words; setup",
        "15_1 Service request form (Sheets)",
        "15_2 Lead capture with business rules (MySQL)",
        "15_3 Your own REST API",
        "15_4 AI email triage",
        "15_5 + 15_6 Capstone: AI support desk",
        "15_7 Error workflow; running in production",
        "Extensions: 15_8 schedule + Claude + Slack, 15_9 n8n ↔ LangGraph",
      ],
    },
    {
      kind: "explainer",
      title: "The Three-Hour Plan",
      demo: M + "README.md",
      split: [1, 1.6],
      what: "Every block ends with a working workflow. Each one reuses what the last one taught.",
      whyTitle: "Before class",
      why: [
        "Docker, Google sign-in and the OpenAI key take longer than any workflow.",
        "Do the README's setup at home.",
      ],
      exampleTitle: "The plan",
      right: [
        { type: "table", size: 9.5, widths: [0.55, 1.6, 2.7], head: ["Time", "Block", "You build"], rows: [
          ["0:00", "Ideas and setup", "–"],
          ["0:20", "No-code app", "15_1 service request form"],
          ["0:45", "Business rules", "15_2 lead capture"],
          ["1:15", "APIs", "15_3 your own REST API"],
          ["1:45", "Generative AI", "15_4 email triage"],
          ["2:15", "Capstone", "15_5 + 15_6 AI support desk"],
          ["2:45", "Reliability", "15_7 error handler"],
        ] },
      ],
      takeaway: "Seven workflows, each building on the last.",
    },
    {
      kind: "explainer",
      title: "n8n in Five Words",
      demo: "Concept",
      what: "n8n builds automations from boxes on a canvas. Five words cover almost everything.",
      flow: [
        { icon: "FaBolt", label: "Trigger" },
        { icon: "FaCubes", label: "Nodes" },
        { icon: "FaClockRotateLeft", label: "Execution" },
      ],
      whyTitle: "The five words",
      why: [
        "**Workflow:** the whole canvas – one process.",
        "**Trigger:** what starts it (form, schedule…).",
        "**Node:** one box that does one job.",
        "**Item:** one record; 20 rows = 20 items.",
        "**Execution:** one run, saved with all its data.",
      ],
      exampleTitle: "Our first workflow",
      trace:
`Form Trigger    someone submits the form
Edit Fields     add a ticket ID
Google Sheets   append a row
Form ending     show the ticket ID`,
      takeaway: "A trigger starts it; nodes do the work.",
    },
    {
      kind: "explainer",
      title: "Setup: n8n and MySQL in Docker",
      demo: M + "15_schema.sql  ·  Get-Content 15_schema.sql | docker exec -i mysql mysql …",
      split: [1, 1.35],
      what: "Two containers: n8n, and a MySQL database for it to use.",
      whyTitle: "Then",
      why: [
        "Open localhost:5678 and create the owner account.",
        "MySQL host: **host.docker.internal** – localhost is n8n itself.",
        "One Google sign-in for Sheets and Gmail.",
        "An OpenAI key with a monthly limit.",
      ],
      exampleTitle: "PowerShell (first time only)",
      code:
`docker run -d --name n8n -p 5678:5678 \`
  -e GENERIC_TIMEZONE=Asia/Kolkata -e TZ=Asia/Kolkata \`
  -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n

docker run -d --name mysql -p 3306:3306 \`
  -e MYSQL_ROOT_PASSWORD=root123 -e MYSQL_DATABASE=bizdb \`
  -e MYSQL_USER=n8n -e MYSQL_PASSWORD=n8npass \`
  -v mysql_data:/var/lib/mysql mysql:8.4

Get-Content 15_schema.sql |
  docker exec -i mysql mysql -un8n -pn8npass bizdb`,
      takeaway: "Two containers, then three credentials.",
    },
    {
      kind: "explainer",
      title: "Test vs Production",
      demo: M + "15_1_service_request_intake.json  (form: /form/raise-request)",
      what: "Every trigger has two web addresses. The test one works once, while you watch. The production one works always – once the workflow is switched on.",
      flow: [
        { icon: "FaWrench", label: "Test URL" },
        { icon: "FaPlay", label: "Activate" },
        { icon: "FaRocket", label: "Production URL" },
      ],
      why: [
        "**Test:** contains /form-test/ or /webhook-test/.",
        "**Production:** contains /form/ or /webhook/.",
        "Every production run is saved under Executions.",
      ],
      exampleTitle: "The most common mistake",
      trace:
`You share:  .../form-test/raise-request
First person: works
Second person: "workflow not listening"

Share instead: .../form/raise-request`,
      takeaway: "Share the production URL, never the test one.",
    },
    {
      kind: "explainer",
      title: "15_1 A Service Request Form",
      demo: M + "15_1_service_request_intake.json  ·  tickets_header.csv",
      split: [1, 1.1],
      what: "A small app with no code: the form is the screen, a Google Sheet is the database.",
      flow: [
        { icon: "FaWpforms", label: "Form" },
        { icon: "FaPen", label: "Add ID" },
        { icon: "FaTable", label: "Save row" },
        { icon: "FaReply", label: "Thank you" },
      ],
      why: [
        "The form asks: name, email, category, priority, description.",
        "Each request gets a unique, readable ticket ID.",
        "The person sees it: \"Your ticket SR-261109-41\".",
      ],
      exampleTitle: "Edit Fields – the ticket ID",
      code:
`ticket_id  = SR-{{ $now.toFormat('yyMMdd') }}-{{ $execution.id }}
created_at = {{ $now.toFormat('yyyy-MM-dd HH:mm') }}
status     = Open`,
      takeaway: "Form in, row saved, ID shown – no code.",
    },
    {
      kind: "explainer",
      title: "Expressions: Reading Data Anywhere",
      demo: M + "15_2_lead_capture.json",
      split: [1, 1.15],
      what: "Anything inside {{ }} is a small piece of JavaScript. It can read the current item, any earlier node, or today's date.",
      whyTitle: "Four patterns",
      why: [
        "**{{ $json.email }}** – from the node just before.",
        "**{{ $('Edit Fields').item.json.email }}** – from any earlier node.",
        "**{{ $now }}**, **{{ $today.minus({days: 1}) }}** – dates.",
        "**{{ $json.Email.trim().toLowerCase() }}** – JS methods.",
      ],
      exampleTitle: "15_2 – clean and sort a lead",
      code:
`name    = {{ $json.Name.trim() }}
email   = {{ $json.Email.trim().toLowerCase() }}
segment = {{ $json.Budget == 'Above 5 lakh' ? 'hot'
           : $json.Budget == '1-5 lakh' ? 'warm'
           : 'cold' }}`,
      terms: "After MySQL, **$json** is only {\"success\": true} – so later emails read the lead from Edit Fields.",
      takeaway: "{{ }} reads data from anywhere in the workflow.",
    },
    {
      kind: "explainer",
      title: "15_2 Leads and Business Rules",
      demo: M + "15_2_lead_capture.json  (form: /form/lead)",
      what: "Clean the form input, save it to MySQL, then send a different welcome email depending on the budget.",
      flow: [
        { icon: "FaPen", label: "Clean" },
        { icon: "FaDatabase", label: "Save" },
        { icon: "FaShuffle", label: "Route" },
        { icon: "FaEnvelope", label: "Email" },
      ],
      whyTitle: "Routing nodes",
      why: [
        "**IF:** two paths, true or false.",
        "**Switch:** one path per value (hot / warm / cold).",
        "**Filter:** drop items that fail a check.",
        "**Merge:** join two paths back into one.",
      ],
      exampleTitle: "One lead",
      trace:
`Form:   Asha, ASHA@Example.com, "Above 5 lakh"
Clean:  asha@example.com, segment = hot
MySQL:  INSERT into leads
Switch: hot -> "hot lead" email`,
      takeaway: "Clean it, save it, route it by a rule.",
    },
    {
      kind: "explainer",
      title: "15_3 Your Own REST API",
      demo: M + "15_3_service_request_api.json  (POST /webhook/service-request)",
      split: [1, 1.15],
      what: "A Webhook trigger turns a workflow into a web address other programs can call – with proper replies.",
      flow: [
        { icon: "FaGlobe", label: "POST" },
        { icon: "FaCircleCheck", label: "Valid?" },
        { icon: "FaReply", label: "201 or 400" },
      ],
      why: [
        "Valid → save to MySQL → reply 201 with the ticket ID.",
        "Missing email → reply 400 with the reason.",
        "Webhook data sits under $json.body.",
      ],
      exampleTitle: "Call it from PowerShell",
      code:
`$body = @{ name = 'Asha Patil'
           email = 'asha@example.com'
           issue = 'Printer not working' } | ConvertTo-Json
Invoke-RestMethod -Method Post \`
  -Uri http://localhost:5678/webhook-test/service-request \`
  -ContentType 'application/json' -Body $body
# status  ticket_id
# created SR-261109-26`,
      takeaway: "A webhook makes a workflow into an API.",
    },
    {
      kind: "explainer",
      title: "AI Inside a Workflow",
      demo: M + "15_4_email_triage.json, 15_6_ai_support_desk.json",
      split: [1, 1.35],
      what: "Each AI step is just one node in an otherwise ordinary workflow. The model itself plugs in underneath as a sub-node.",
      flow: [
        { icon: "FaTags", label: "Classify" },
        { icon: "FaCompress", label: "Summarise" },
        { icon: "FaPen", label: "Write" },
      ],
      why: [
        "Classify an email → Billing (15_4).",
        "Summarise a ticket in 12 words (15_6).",
        "Draft a reply (15_6).",
      ],
      exampleTitle: "Which node",
      right: [
        { type: "table", size: 10, widths: [2.1, 2.1, 0.6], head: ["Node", "Use it for", "Here"], rows: [
          ["Text Classifier", "One output per category", "15_4"],
          ["Basic LLM Chain + Output Parser", "Prompt in, checked JSON out", "15_6"],
          ["OpenAI Chat Model", "The model under both (gpt-4o-mini, temp 0)", "both"],
          ["AI Agent", "A model that picks tools", "–"],
        ] },
      ],
      takeaway: "AI is one more node – with the model plugged in below.",
    },
    {
      kind: "explainer",
      title: "15_4 AI Email Triage",
      demo: M + "15_4_email_triage.json  ·  test_emails.txt",
      what: "Every unread email gets a category label and a row in a log sheet – and is marked read, so it's never handled twice.",
      flow: [
        { icon: "FaInbox", label: "New email" },
        { icon: "FaTags", label: "Classify" },
        { icon: "FaTable", label: "Label + log" },
        { icon: "FaCheck", label: "Mark read" },
      ],
      whyTitle: "Prompts for automation",
      why: [
        "Exact categories, each with a description.",
        "An \"Other\" path for anything unclear.",
        "Temperature 0: same email, same answer.",
      ],
      exampleTitle: "One email",
      trace:
`Subject:  "Charged twice"
Body:     "I was charged twice for
           September..."
Category: Billing
Label:    AI/Billing
Log row:  time, from, subject, Billing
Then:     marked as read`,
      takeaway: "Classify, label, log – once per email.",
    },
    {
      kind: "explainer",
      title: "Capstone: 15_6 AI Support Desk",
      demo: M + "15_5_customer_lookup_api.json → 15_6_ai_support_desk.json  (form: /form/support)",
      what: "A form, a customer lookup, an LLM that sorts and drafts a reply, a database – and a person checks the urgent ones.",
      flow: [
        { icon: "FaWpforms", label: "Form" },
        { icon: "FaIdCard", label: "Look up tier" },
        { icon: "FaBrain", label: "LLM sorts + drafts" },
        { icon: "FaCodeBranch", label: "Urgent?" },
      ],
      why: [
        "**Urgent:** reply saved as a draft; the lead is alerted.",
        "**Otherwise:** reply sent automatically.",
        "Deadline from the tier: Gold 4 h, Standard 24 h.",
      ],
      whyTitle: "Two kinds of reply",
      exampleTitle: "One request",
      trace:
`Asha (Gold): "Charged twice for
              September!"
LLM:  Billing, High,
      "Charged twice for September plan"
MySQL: ticket saved, SLA 4 h
High -> Gmail draft + alert the lead`,
      takeaway: "The AI drafts; a person checks what matters.",
    },
    {
      kind: "explainer",
      title: "Making the LLM Return Fields",
      demo: M + "15_6_ai_support_desk.json",
      split: [1, 1.1],
      what: "The output parser forces the LLM's answer into fixed fields. Later nodes read a field instead of parsing text.",
      flow: [
        { icon: "FaComment", label: "LLM text" },
        { icon: "FaFilter", label: "Parser" },
        { icon: "FaTableList", label: "Fields" },
      ],
      why: [
        "Later nodes read {{ $json.output.priority }}.",
        "No string parsing.",
        "A bad answer fails loudly, not quietly.",
      ],
      exampleTitle: "What the parser expects",
      code:
`{
  "category": "Billing",      // Billing|Technical|
                              // Delivery|General
  "priority": "High",         // Low|Medium|High
  "summary":  "Charged twice for September plan",
  "reply":    "Dear Asha, ..." // max 80 words, no
                               // promises of refunds
}`,
      takeaway: "Ask for fields, not paragraphs.",
    },
    {
      kind: "explainer",
      title: "15_7 When Things Fail",
      demo: M + "15_7_error_handler.json  (test: docker stop mysql, submit the 15_6 form)",
      what: "Plan for failure from the first workflow. One error workflow catches every failed run, logs it and emails you.",
      flow: [
        { icon: "FaTriangleExclamation", label: "A run fails" },
        { icon: "FaTable", label: "Log it" },
        { icon: "FaBell", label: "Email admin" },
      ],
      whyTitle: "Four tools",
      why: [
        "**Retry on fail:** for brief hiccups.",
        "**Error output:** failed items take another path.",
        "**Error workflow:** Settings → Error workflow → 15_7.",
        "**Executions:** the red node shows what went wrong.",
      ],
      exampleTitle: "Try it",
      trace:
`docker stop mysql
submit the 15_6 form
-> MySQL node fails
-> 15_7 runs: logs workflow, node,
   message, link to the run
-> you get an email
docker start mysql`,
      takeaway: "Add an error workflow before you go live.",
    },
    {
      kind: "explainer",
      title: "Running It for Real",
      demo: "Concept  ·  backups: README.md → Backups",
      split: [1, 1.15],
      what: "Before an AI workflow goes live, answer four questions – and get four settings right.",
      whyTitle: "Four questions",
      why: [
        "**Cost:** cheap per email – still set a monthly limit.",
        "**Wrong answers:** check outputs, keep an Other path.",
        "**Privacy:** no passwords or card numbers to the model.",
        "**Prompt injection:** an email can contain instructions.",
      ],
      exampleTitle: "Four settings",
      trace:
`Activate          production URLs need it
GENERIC_TIMEZONE  drives every schedule
WEBHOOK_URL       public address on a server
Back up           export workflows as JSON
                  (into Git); dump MySQL`,
      takeaway: "Limit cost, check answers, protect data, back up.",
    },
    {
      kind: "explainer",
      title: "15_8 Schedule, Claude and Slack",
      demo: M + "15_8_scheduled_competitor_monitor.json   (extension)",
      what: "Every weekday at 08:00: read a competitor's catalogue, let Claude summarise the prices, post it to Slack.",
      flow: [
        { icon: "FaClock", label: "08:00" },
        { icon: "FaGlobe", label: "Fetch page" },
        { icon: "FaRobot", label: "Claude" },
        { icon: "FaSlack", label: "Slack" },
      ],
      why: [
        "Page down after 3 tries? Post a warning instead.",
        "Swap Claude for OpenAI – the chain stays the same.",
        "Tested: 20 titles with prices from books.toscrape.com.",
      ],
      exampleTitle: "Reading the schedule: 0 8 * * 1-5",
      trace:
`0 8   at 08:00 (GENERIC_TIMEZONE)
* *   every day of every month
1-5   Monday to Friday`,
      takeaway: "Schedule it, fetch it, summarise it, post it.",
    },
    {
      kind: "explainer",
      title: "15_9 n8n and LangGraph Together",
      demo: M + "15_9_langgraph_bridge.json  +  15_9_langgraph_agent_service.py",
      split: [1, 1.15],
      what: "When a step needs real code, put the code behind a REST API. n8n calls the LangGraph agent; the agent can call n8n back.",
      flow: [
        { icon: "FaBolt", label: "n8n webhook" },
        { icon: "FaRobot", label: "LangGraph agent" },
        { icon: "FaDatabase", label: "n8n: save ticket" },
      ],
      whyTitle: "Each side does its best job",
      why: [
        "**n8n:** triggers, logins, 400+ apps, retries.",
        "**LangGraph:** branching reasoning, loops.",
        "Either side down? The other fails politely.",
      ],
      exampleTitle: "What comes back (in 1.6 s)",
      code:
`{"route": "ticket",
 "ticket_id": "SR-261115-07",
 "answer": "Hi Asha, ticket SR-261115-07 is
            open - a technician will be
            in touch..."}`,
      terms: "n8n (in Docker) reaches the service at **host.docker.internal:8015**.",
      takeaway: "Low-code for plumbing, code for reasoning.",
    },
    {
      kind: "summary",
      title: "Module 15 Summary",
      subtitle: "What you built",
      built: [
        { tag: "15_1", title: "A no-code form app", text: "Form → sheet → confirmation" },
        { tag: "15_2", title: "Business rules", text: "Clean, store in MySQL, route by segment" },
        { tag: "15_3", title: "Your own API", text: "Webhook with validation and status codes" },
        { tag: "15_4", title: "AI email triage", text: "Classifier → label → log" },
        { tag: "15_6", title: "AI support desk", text: "LLM + schema + SLA + human review + error workflow" },
        { tag: "15_9", title: "Low-code + code", text: "A cron monitor; n8n calling a LangGraph agent" },
      ],
      takeaways: [
        "Share production URLs, never test URLs",
        "Expressions read any earlier node: $('Node').item.json",
        "Put the LLM in one node and give it a schema",
        "Keep a human on high-stakes replies",
        "Add an error workflow before you go live",
      ],
      next: "Module 16: Guardrails – NeMo, Guardrails AI and Safety",
    },
  ],
};
