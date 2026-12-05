// Ported from the hand-edited deck (2026-12-04): the .pptx is the final word, layouts here are close, not exact.
// DEMO lines are written as on the deck (what to do in n8n, or the command to run, from inside 15_n8n/).
const intro = (text) => ({ type: "text", size: 13, text });
const note = (items, size = 11.5) => ({ type: "callout", style: "note", size, text: items.map((t) => "•  " + t).join("\n") });
const before = (first, second) => note(["**Before you run:** " + first, second], 11);
const code = (c, size = 8.5, caption) => ({ type: "code", size, code: c, caption });
const table = (head, rows, widths, size = 11) => ({ type: "table", size, widths, head, rows, headColor: "orange", firstBold: false });
const chain = (items, extra = {}) => ({ type: "chain", size: 10, items, ...extra });

module.exports = {
  section: "Module 15 – Low-Code AI Automation with n8n",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 15",
      title: "Low-Code AI Automation with n8n",
      subtitle: "Five shop workflows: a form, lead enrichment, error handling, a daily monitor, and LangGraph",
      goals: [
        { icon: "FaCubes", title: "Run n8n yourself", text: "Docker, credentials, production" },
        { icon: "FaDatabase", title: "Build with nodes", text: "triggers, webhooks, expressions" },
        { icon: "FaDiagramProject", title: "Add AI", text: "OpenAI and Claude nodes" },
        { icon: "FaServer", title: "Make it reliable", text: "retries, fallbacks, error workflow" },
      ],
      agenda: [
        "n8n in five words",
        "Setup: Docker, credentials, one Sheet",
        "15_1 A first workflow",
        "15_2 Lead enrichment with OpenAI",
        "15_3 Errors, retries, fallbacks",
        "15_4 A daily competitor monitor",
        "15_5 n8n and LangGraph",
        "Running n8n in production",
      ],
    },
    {
      title: "n8n in Five Words",
      demo: "Concept",
      blocks: [
        intro("n8n builds automations from boxes (nodes) on a canvas. Five words cover almost everything"),
        table(["Word", "What it means", "In our shop"], [
          ["Workflow", "One automation: nodes joined by arrows", "15_2 Lead Enrichment"],
          ["Node", "One step: read, decide, call an API, save", "Read Company Website"],
          ["Trigger", "The first node: what starts the workflow", "A form, a webhook, a timer"],
          ["Credential", "A saved login or API key, kept encrypted by n8n", "OpenAI, Slack, Google"],
          ["Expression", "A small piece of JavaScript inside {{ }}", "{{ $json.body.email }}"],
        ], [1.2, 3.1, 2.2]),
        note(["All workflows are files in 15_n8n/: import one with Workflows -> Create -> ... -> Import from File"]),
      ],
    },
    {
      title: "Setup 1: Run n8n in Docker",
      demo: "Then open http://localhost:5678 and create the owner account",
      blocks: [
        intro("n8n runs in one container. The volume keeps your workflows and credentials when the container stops"),
        code(
`docker volume create n8n_data

docker run -d --name n8n -p 5678:5678 \`
  -e GENERIC_TIMEZONE=Asia/Kolkata -e TZ=Asia/Kolkata \`
  --add-host=host.docker.internal:host-gateway \`
  -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n

# next time:   docker start n8n          stop:   docker stop n8n`, 9, "Run once, in PowerShell"),
        note([
          "**--add-host** lets n8n reach programs on your PC as host.docker.internal (needed in 15_5)",
          "**TZ** makes the 08:00 timer in 15_4 run at 08:00 Indian time, not UTC",
        ]),
      ],
    },
    {
      title: "Setup 2: Credentials",
      demo: "Concept",
      blocks: [
        intro("Get each key once, then in n8n: Credentials -> Add credential -> pick the type -> paste it"),
        table(["Credential", "Where to get it", "Used by"], [
          ["OpenAI", "platform.openai.com -> API keys -> Create (add a little billing credit)", "15_2"],
          ["Anthropic", "console.anthropic.com -> API keys -> Create key", "15_4"],
          ["Slack", "api.slack.com/apps -> Create app -> scope chat:write -> Install -> copy the xoxb- token; in Slack make #sales, #alerts, #price-watch and /invite the app", "15_2 - 15_4"],
          ["Google Sheets", "console.cloud.google.com: enable Sheets + Drive API, OAuth client (Web app), redirect http://localhost:5678/rest/oauth2-credential/callback; in n8n: Sign in with Google", "all"],
        ], [1.2, 4.6, 0.9], 10.5),
        note([
          "Keys live only in n8n, encrypted - never in a workflow file. Exported workflows carry no keys",
          "Google says \"app not verified\"? Add your Gmail address as a Test user on the OAuth consent screen",
        ]),
      ],
    },
    {
      title: "Setup 3: One Google Sheet",
      demo: "Google Sheets -> Blank spreadsheet, name it Shop, add the five tabs above",
      blocks: [
        intro("Every workflow saves its results to one spreadsheet called Shop - one tab per workflow"),
        code(
`Enquiries   enquiry_id | received_at | name | email | product | question                       (15_1)
Leads       lead_id | received_at | name | email | company | industry | company_size |
            what_they_want | score | segment                                                   (15_2)
Errors      time | workflow | node | message | execution_url                                   (15_3)
Prices      date | summary                                                                     (15_4)
Tickets     ticket_id | created_at | name | email | issue                                      (15_5)`, 8.5, "Tab name: row 1 (the column headings)"),
        note(["The headings must match exactly: the Sheets nodes write each value under its heading"]),
      ],
    },
    {
      title: "15_1 A First Workflow: Enquiry Form",
      demo: "Execute workflow, then open the Test URL of the form (or Publish: http://localhost:5678/form/shop-enquiry)",
      blocks: [
        intro("A small app with no code: the form is the screen, the Google Sheet is the database"),
        before("Setup 1-3 done. Import 15_1_shop_enquiry_form.json", "In Save to Enquiries Sheet: pick your Google Sheets credential and the Shop spreadsheet"),
        chain(["📝 Enquiry Form", "✏️ Add ID and Time", "📊 Save to Enquiries Sheet", "✅ Thank-You Page"]),
        code(
`Form:     Asha Rao | asha@example.com | Mouse | My mouse stopped working. Can I return it?
Sheet:    new row in Enquiries: EQ-261204-8 | (date, time) | Asha Rao | asha@example.com | Mouse | ...
Page:     Thank you! Your enquiry ID is EQ-261204-8. We reply within one working day.`, 8.5, "Our run"),
      ],
    },
    {
      title: "Expressions and Test vs Production",
      demo: "Concept",
      blocks: [
        intro("Anything inside {{ }} is JavaScript that reads data. Every trigger has a test and a live address"),
        table(["Expression", "Gives"], [
          ["{{ $json.body.email }}", "a field of the item coming in"],
          ["{{ $('New Lead').item.json.body.company }}", "a field from any earlier node"],
          ["{{ $now.toFormat('yyyy-MM-dd') }}    {{ $execution.id }}", "today's date; this run's number"],
          ["{{ $json.data.replace(/<[^>]+>/g, ' ').slice(0, 2000) }}", "web page text without HTML tags"],
        ], [3.6, 3.0]),
        code(
`Test:        /webhook-test/lead   /form-test/shop-enquiry   works once, after you click Execute workflow
Production:  /webhook/lead        /form/shop-enquiry        works always, once the workflow is Published`, 8.5, "Test vs production address"),
      ],
    },
    {
      title: "15_2 Lead Enrichment: the Flow",
      demo: "Publish 15_2, then send a lead (next slide)",
      blocks: [
        intro("A business buyer posts an enquiry to our webhook. n8n reads their website, OpenAI qualifies the lead\nand writes a reply, the Sheet keeps it, and hot leads go to Slack"),
        before("import 15_2_lead_enrichment.json and 15_3_error_handler.json. Pick credentials in:", "Enrich Lead (OpenAI), Save to Leads Sheet (Sheets, Shop), Alert Sales on Slack (Slack, #sales)"),
        chain(["🌐 New Lead", "🔎 Read Website", "🤖 Enrich Lead", "📊 Leads Sheet", "🔥 Hot? Slack"]),
        table(["Node", "What it does"], [
          ["New Lead (Webhook)", "POST /webhook/lead with name, email, company, website, message"],
          ["Read Company Website", "HTTP Request: GET the website (3 tries)"],
          ["Enrich Lead (OpenAI)", "industry, size, score, hot/warm/cold, and a reply - as JSON"],
          ["Reply to Caller", "sends lead_id, segment, score and the reply back to the caller"],
        ], [2.0, 4.6], 10.5),
      ],
    },
    {
      title: "15_2 Lead Enrichment: a Run",
      demo: "PowerShell: the command above (15_2 published)",
      blocks: [
        intro("Call the webhook like any REST API"),
        code(
`$lead = @{ name = 'Priya Menon'; email = 'priya@brightdesk.example'; company = 'Thoughtworks'
           website = 'https://www.thoughtworks.com/en-in'
           message = 'We are opening a new office in Pune and need 40 laptops, 40 keyboards and 40 mice.' }
Invoke-RestMethod -Method Post -Uri http://localhost:5678/webhook/lead \`
  -ContentType 'application/json' -Body ($lead | ConvertTo-Json)`, 8.5, "Send a lead (PowerShell)"),
        code(
`lead_id  LD-261204-3       industry  Technology Consultancy      company_size  large
segment  hot               score     90
reply    Hi Priya, Thank you for reaching out! We'd be happy to provide you with a bulk
         pricing quote for the laptops, keyboards, and mice ... The Shop Team

Slack #sales   :fire: Hot lead - Thoughtworks (score 90)
               Wants: bulk pricing for 40 laptops, keyboards, and mice`, 8.5, "Our run"),
      ],
    },
    {
      title: "The OpenAI Node: Prompt, Model, JSON",
      demo: "Open the Enrich Lead node in 15_2",
      blocks: [
        intro("Resource Text, operation Message a Model. Three choices: the model, the messages, the output format"),
        code(
`Model          gpt-4o-mini                       (cheap and fast; pick a bigger one for harder work)
Message 1      System:  You qualify business leads for a small electronics shop ... hot = clear bulk need
Message 2      User:    Name: {{ $('New Lead').item.json.body.name }}
                        Message: {{ $('New Lead').item.json.body.message }}
                        Website text: {{ $json.website_text }}
Output Format  JSON Schema:  industry, company_size, what_they_want, score, segment, reply

Next node reads a field:   {{ $json.output[0].content[0].text.segment }}    ->  hot`),
        note([
          "The JSON schema makes the model return fixed fields, so later nodes read a field instead of parsing text",
          "Temperature 0 gives the same answer for the same lead",
        ]),
      ],
    },
    {
      title: "Storing Outputs: Sheets, Airtable, Notion",
      demo: "Concept",
      blocks: [
        intro("The same lead row can go to any of the three: swap one node, keep the rest of the workflow"),
        table(["Store", "Credential", "In 15_2"], [
          ["Google Sheets", "Google OAuth (Setup 2)", "Save to Leads Sheet (on)"],
          ["Airtable", "airtable.com/create/tokens: a personal access token", "Save to Airtable (switched off)"],
          ["Notion", "notion.so/my-integrations: a secret; share the database with it", "Save to Notion (switched off)"],
        ], [1.4, 3.6, 2.4]),
        note([
          "To try one: right-click the node -> Activate, pick the credential, base/table or database",
          "Sheets for quick lists, Airtable for typed fields and views, Notion when the team already works there",
        ]),
      ],
    },
    {
      title: "15_3 Errors, Retries and Fallbacks",
      demo: "Send the two leads above to http://localhost:5678/webhook/lead",
      blocks: [
        intro("Three tools, all inside 15_2 - and one error workflow for everything"),
        before("in 15_3 pick Sheets (Shop) and Slack (#alerts), Publish it. Then in 15_2:", "... -> Settings -> Error workflow -> 15_3 Error Handler, and Publish 15_2 again"),
        table(["Tool", "Where", "What happens"], [
          ["Retry on fail", "Read Company Website: 3 tries, 2 s apart", "a slow site gets a second chance"],
          ["Error output", "Read Company Website -> No Website", "fallback: enrich from the message only"],
          ["Error workflow", "Stop: No Email -> 15_3 Error Handler", "logged in Errors, alert in #alerts"],
        ], [1.4, 2.6, 2.6], 10.5),
        code(
`website = 'https://ravi-traders.invalid'  ->  3 tries (7 s), fallback   ->  segment cold, score 30
no email                                  ->  HTTP 500, then Slack #alerts:
     :rotating_light: 15_2 Lead Enrichment failed at Stop: No Email   <Open the failed run>`, 8.5, "Our run"),
      ],
    },
    {
      title: "15_4 A Daily Competitor Monitor",
      demo: "Execute workflow to run it now; Publish and it runs every weekday at 08:00",
      blocks: [
        intro("Nobody starts this one: a cron timer does. Claude summarises a competitor's prices for the team"),
        before("import 15_4_competitor_price_monitor.json. Pick credentials in: Anthropic Chat Model,", "both Slack nodes (#price-watch), Log to Prices Sheet (Shop). Settings -> Error workflow -> 15_3"),
        chain(["⏰ 0 8 * * 1-5", "🌐 Get Prices", "📦 All Together", "🤖 Claude", "💬 Slack + Sheet"]),
        code(
`Competitor price watch
Price range: $64 - $999.99
Cheapest items: WD 2TB Elements Portable External Hard Drive - $64, SanDisk SSD PLUS 1TB - $109
Most expensive item: Samsung 49-Inch CHG90 Gaming Monitor - $999.99
Idea: Offer a bundle discount on external drives and SSDs to encourage higher sales volume.`, 8.5, "Example message in Slack #price-watch (prices from fakestoreapi.com; if it fails 3 times -> an alert)"),
      ],
    },
    {
      title: "15_5 n8n and LangGraph",
      demo: "python 15_5_langgraph_agent_service.py      (leave it running)",
      blocks: [
        intro("When a step needs real code, put the code behind a REST API - and let each side call the other"),
        before("start the agent (below). Import 15_5_langgraph_bridge.json, pick Sheets (Shop) in", "Save to Tickets Sheet, Publish. Then POST {question, name, email} to /webhook/ask-agent"),
        chain(["🌐 n8n: ask-agent", "🤖 LangGraph agent :8015", "🎫 n8n: save-ticket -> Sheet"]),
        code(
`"How long is the warranty on a keyboard?"   -> route answer
      The warranty on a keyboard is 1 year from the date of delivery. ... The Shop Team
"My new mouse stopped working after two days."   -> route ticket, ticket_id TK-261204-11
      ... A ticket (TK-261204-11) has been created, and our team will contact you shortly.
Agent not running   -> HTTP 503 {"error": "The agent is not running - start 15_5_..."}`, 8.5, "Our run"),
      ],
    },
    {
      title: "Running n8n in Production",
      demo: "Edit the three change-me values, then: docker compose up -d     (in 15_n8n/)",
      blocks: [
        intro("15_n8n/docker-compose.yml: n8n plus a PostgreSQL database, restarted automatically"),
        table(["Setting", "Why"], [
          ["DB_TYPE=postgresdb", "workflows and run history in a real database, not a file"],
          ["N8N_ENCRYPTION_KEY", "encrypts every credential - keep it safe, never change it"],
          ["WEBHOOK_URL=https://...", "the public address in webhook and form links; put HTTPS in front"],
          ["EXECUTIONS_DATA_MAX_AGE", "delete run history after 14 days"],
        ], [2.2, 4.6]),
        code(
`docker exec n8n n8n export:workflow --all --output=/home/node/.n8n/workflows.json
docker exec n8n n8n import:workflow --input=/home/node/.n8n/workflows.json      # on the new server`, 8.5, "Move and back up workflows (no keys inside)"),
      ],
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Library Workflows in n8n",
      demo: "15_n8n/15_6_exercise_library.md   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. A \"suggest a book\" form into a Google Sheet.", "2. OpenAI node with a JSON schema: category, priority, reply.", "3. A 9 am overdue reminder (skip child cards).", "4. Retries, a fallback and an error workflow."],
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
      title: "Module 15 Summary",
      subtitle: "What you built",
      built: [
        { tag: "15_1", title: "A first workflow", text: "Form -> Sheet -> thank-you page" },
        { tag: "15_2", title: "Lead enrichment", text: "Webhook, website, OpenAI JSON, Slack" },
        { tag: "15_3", title: "Reliability", text: "Retry, fallback path, error workflow" },
        { tag: "15_4", title: "Scheduled AI", text: "Cron, Claude, Slack" },
        { tag: "15_5", title: "n8n + LangGraph", text: "Each side calls the other over HTTP" },
      ],
      takeaways: [
        "A trigger starts it; nodes do one step each",
        "Expressions in {{ }} read any earlier data",
        "Ask the LLM for JSON, then read fields",
        "Plan for failure: retry, fallback, alert",
        "Production: Postgres, an encryption key, HTTPS",
      ],
      next: "Module 16: Guardrails: NeMo, Guardrails AI and Safety",
    },
  ],
};
