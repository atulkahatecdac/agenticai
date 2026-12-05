# Module 15 – Workflow Automation with n8n

Five importable n8n workflows for module 15 of the advanced deck, in slide order. Like modules 10–14, they all
work for the same small electronics shop. The slides list what to run before each demo. This file gathers the
same steps in one place.

| # | File | What it shows |
|---|---|---|
| 15_1 | `15_1_shop_enquiry_form.json` | A first workflow: Form Trigger -> enquiry ID and time -> **Enquiries** sheet -> thank-you page |
| 15_2 | `15_2_lead_enrichment.json` | Webhook `POST /webhook/lead` -> read the company website (HTTP Request, 3 tries, fallback) -> **OpenAI** node with a JSON schema -> **Leads** sheet (Airtable and Notion nodes switched off) -> hot leads to **Slack** #sales -> reply to the caller |
| 15_3 | `15_3_error_handler.json` | Error Trigger -> **Errors** sheet -> Slack #alerts with a link to the failed run (the error workflow of 15_2 and 15_4) |
| 15_4 | `15_4_competitor_price_monitor.json` | **Schedule Trigger** `0 8 * * 1-5` -> competitor prices (fakestoreapi.com, 3 tries; failure -> Slack alert) -> **Anthropic** (Claude) summary -> Slack #price-watch + **Prices** sheet |
| 15_5 | `15_5_langgraph_bridge.json` + `15_5_langgraph_agent_service.py` | n8n and LangGraph call each other: `POST /webhook/ask-agent` -> the agent on port 8015; for a faulty product the agent calls `POST /webhook/save-ticket`, which saves to the **Tickets** sheet. Agent down -> 503 |
| – | `docker-compose.yml` | n8n for production: PostgreSQL, a fixed encryption key, `WEBHOOK_URL`, run history pruned after 14 days |

The workflow files contain no keys. After you import one, open each node that shows a warning and pick your own
credential.

## Setup (once)

**1. Run n8n in Docker** (PowerShell), then open http://localhost:5678 and create the owner account.

```powershell
docker volume create n8n_data
docker run -d --name n8n -p 5678:5678 `
  -e GENERIC_TIMEZONE=Asia/Kolkata -e TZ=Asia/Kolkata `
  --add-host=host.docker.internal:host-gateway `
  -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
# next time: docker start n8n        stop: docker stop n8n
```

`--add-host` lets n8n reach the 15_5 agent on your PC. `TZ` makes the 08:00 timer in 15_4 run at 08:00 Indian time.

**2. Credentials**: in n8n, go to Credentials -> Add credential:

| Credential | Where to get it | Used by |
|---|---|---|
| OpenAI | platform.openai.com -> API keys | 15_2 |
| Anthropic | console.anthropic.com -> API keys | 15_4 |
| Slack | api.slack.com/apps -> Create app -> scope `chat:write` -> Install -> `xoxb-` token; create #sales, #alerts, #price-watch and `/invite` the app | 15_2–15_4 |
| Google Sheets | console.cloud.google.com: enable the Sheets and Drive APIs, create an OAuth client (Web app) with redirect `http://localhost:5678/rest/oauth2-credential/callback`, then click Sign in with Google in n8n (if Google says the app is not verified, add yourself as a Test user) | all |

**3. One Google Sheet** named `Shop`, with these tabs. Row 1 of each tab holds the column headings, which must
match exactly:

| Tab | Row 1 |
|---|---|
| Enquiries | enquiry_id, received_at, name, email, product, question |
| Leads | lead_id, received_at, name, email, company, industry, company_size, what_they_want, score, segment |
| Errors | time, workflow, node, message, execution_url |
| Prices | date, summary |
| Tickets | ticket_id, created_at, name, email, issue |

## Running the demos

- **15_1**: Import the file and pick the Sheets credential and the Shop spreadsheet. Click Execute workflow
  and open the form's Test URL. After you Publish, the form is at http://localhost:5678/form/shop-enquiry.
- **15_2 and 15_3**: Import both files.
  - In 15_3, pick credentials for Sheets and Slack (#alerts), then Publish.
  - In 15_2, pick credentials for OpenAI, Sheets and Slack (#sales). Under Settings, set Error workflow to
    15_3, then Publish.
  - Send a lead:

  ```powershell
  $lead = @{ name = 'Priya Menon'; email = 'priya@brightdesk.example'; company = 'Thoughtworks'
             website = 'https://www.thoughtworks.com/en-in'
             message = 'We are opening a new office in Pune and need 40 laptops, 40 keyboards and 40 mice.' }
  Invoke-RestMethod -Method Post -Uri http://localhost:5678/webhook/lead `
    -ContentType 'application/json' -Body ($lead | ConvertTo-Json)
  ```

  For the error demos, send a lead with `website = 'https://ravi-traders.invalid'` (3 tries, then the
  fallback path) and one with no email (HTTP 500, and an alert in #alerts).
- **15_4**: Import the file and pick credentials for Anthropic, both Slack nodes and Sheets. Under Settings,
  set Error workflow to 15_3. Click Execute workflow to run it now. After you Publish, it runs every weekday
  at 08:00.
- **15_5**:
  - Run `python 15_5_langgraph_agent_service.py` and leave it running. It needs `OPENAI_API_KEY`, and its API
    docs are at http://localhost:8015/docs.
  - Import the workflow, pick the Sheets credential, then Publish.
  - Ask a question:

  ```powershell
  $q = @{ question = 'My new mouse stopped working after two days.'; name = 'Asha Rao'; email = 'asha@example.com' }
  Invoke-RestMethod -Method Post -Uri http://localhost:5678/webhook/ask-agent `
    -ContentType 'application/json' -Body ($q | ConvertTo-Json)
  ```

## Production

In `docker-compose.yml`, change the three `change-me` values first. Then run `docker compose up -d` in this
folder. The compose file runs n8n on PostgreSQL. `N8N_ENCRYPTION_KEY` encrypts every saved credential, so keep
it safe and never change it. `WEBHOOK_URL` is the public HTTPS address that appears in webhook and form links.

To move workflows to another server or back them up (exported files contain no keys):

```powershell
docker exec n8n n8n export:workflow --all --output=/home/node/.n8n/workflows.json
docker exec n8n n8n import:workflow --input=/home/node/.n8n/workflows.json
```

LLM answers vary a little from run to run. The slides show one real run.

## Exercise

`15_6_exercise_library.md` – a practice problem on the second case study (WorldReads Library, data in `../library_case/`). No solution is given.
