// Module 15 – rewritten 2026-12-27: nine workflows (15_9 month-end accounts added the same day) (from the Marathi workshop and the SCDL low-code labs),
// one slide each with the same three parts: Set it up / Test it / Check it. Plain words, no jargon.
// DEMO lines name the file to import, relative to 14_advanced/.
const intro = (text) => ({ type: "text", size: 13, text });
const note = (text, size = 11.5) => ({ type: "callout", style: "note", size, text });
const code = (c, caption, size = 9.5) => ({ type: "code", size, code: c, caption });
const chain = (items) => ({ type: "chain", size: 11, items });
const table = (head, rows, widths, size = 11.5) => ({ type: "table", size, widths, head, rows, headColor: "orange", firstBold: true });
// The two cards every example slide has.
const todo = (setup, test) => ({
  type: "cards", size: 11, titleSize: 12.5, d: 0.32,
  items: [
    { icon: "FaWrench", title: "Set it up", lines: setup.map((t, i) => `${i + 1}.  ${t}`) },
    { icon: "FaPlay", title: "Test it", lines: test.map((t, i) => `${i + 1}.  ${t}`) },
  ],
});

module.exports = {
  section: "Module 15 – Low-Code Automation with n8n",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 15",
      title: "Low-Code Automation with n8n",
      subtitle: "Nine workflows, easiest first – boxes, not code",
      goals: [
        { icon: "FaClipboardList", title: "Forms and emails", text: "15_1 – 15_3: a form fills a sheet, sends emails, saves to MySQL" },
        { icon: "FaClock", title: "On a timer", text: "15_4 – 15_5: a daily summary, a weather alert" },
        { icon: "FaPlug", title: "Your own API", text: "15_6: other programs call n8n" },
        { icon: "FaRobot", title: "With AI", text: "15_7 – 15_9: read invoices, sort emails, month-end accounts" },
      ],
      agenda: [
        "What n8n does",
        "Setup: n8n and MySQL, Google sign-in, credentials",
        "Import, test, publish",
        "15_1 Enquiry form -> Google Sheet",
        "15_2 Leave form -> two emails",
        "15_3 Lead form -> MySQL -> three kinds of email",
        "15_4 Every evening: today's sales -> email",
        "15_5 Every morning: rain in London? -> email",
        "15_6 Your own API: a new support ticket",
        "15_7 Invoice PDF -> AI -> MySQL",
        "15_8 New email -> AI sorts it",
        "15_9 Month-end: trial balance, P&L, balance sheet",
        "Your n8n on the internet (ngrok)",
      ],
    },
    {
      kind: "explainer",
      title: "What n8n Does",
      demo: "Concept",
      what: "n8n joins apps together without code. Something happens, then a row of boxes each do one job, in order.",
      flow: [
        { icon: "FaClipboardList", label: "A form is filled in" },
        { icon: "FaTable", label: "Add a row to a sheet" },
        { icon: "FaEnvelope", label: "Send an email" },
      ],
      why: [
        "You drag boxes onto a page and join them with arrows.",
        "Each box shows the data that came in and went out.",
        "Hundreds of apps are ready to use: Gmail, Sheets, MySQL, OpenAI ...",
      ],
      exampleTitle: "Three words to know",
      right: [table(["Word", "Means"], [
        ["Trigger", "The first box: what starts it (a form, a timer, a new email)"],
        ["Node", "Any box: one step"],
        ["Credential", "Your login to an app, saved once in n8n"],
      ], [1.3, 3.2], 12)],
      takeaway: "A trigger starts it; each node does one step.",
    },
    {
      title: "Setup 1: Start n8n and MySQL",
      demo: "Then open http://localhost:5678 and create your owner account",
      blocks: [
        intro("Both run in Docker. Copy these lines into PowerShell, once"),
        code(
`docker volume create n8n_data
docker run -d --name n8n -p 5678:5678 \`
  -e GENERIC_TIMEZONE=Asia/Kolkata -e TZ=Asia/Kolkata \`
  -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n

docker volume create mysql_data
docker run -d --name mysql -p 3306:3306 \`
  -e MYSQL_ROOT_PASSWORD=root123 -e MYSQL_USER=n8n -e MYSQL_PASSWORD=n8npass \`
  -v mysql_data:/var/lib/mysql mysql:8.4

# wait 20 seconds, then, in 15_n8n/ (makes the tables leads, tickets, invoices):
Get-Content shop_schema.sql | docker exec -i mysql mysql -uroot -proot123`, "PowerShell", 9.5),
        note("•  Put your own time zone in (e.g. America/New_York), so \"7 pm\" means 7 pm where you are\n•  Next time, just: docker start n8n mysql"),
      ],
    },
    {
      title: "Setup 2: Google Sign-in (for Gmail and Sheets)",
      demo: "console.cloud.google.com",
      blocks: [
        intro("n8n needs your permission to send Gmail and write to your sheets. You set this up once"),
        { type: "steps", size: 12, titleSize: 13, items: [
          { title: "Create a project", text: "console.cloud.google.com -> New project (any name)" },
          { title: "Turn on three APIs", text: "APIs & Services -> Library: Gmail API, Google Sheets API, Google Drive API" },
          { title: "Consent screen", text: "OAuth consent screen -> External -> add your own Gmail address under Test users" },
          { title: "Make a client", text: "Credentials -> Create credentials -> OAuth client ID -> Web application. Redirect URI: http://localhost:5678/rest/oauth2-credential/callback" },
          { title: "Copy two values", text: "the Client ID and the Client secret – you paste them into n8n next" },
        ] },
      ],
    },
    {
      title: "Setup 3: Credentials in n8n",
      demo: "n8n: Credentials -> Add credential",
      blocks: [
        intro("Add each one once. Every workflow then just picks it from a list"),
        table(["Credential", "What to enter"], [
          ["Gmail OAuth2 API", "Client ID + Client secret, then click Sign in with Google"],
          ["Google Sheets OAuth2 API", "the same Client ID + secret, then Sign in with Google"],
          ["MySQL", "Host host.docker.internal   Database shop   User n8n   Password n8npass"],
          ["OpenAI", "an API key from platform.openai.com (only for 15_7 and 15_8)"],
        ], [2.4, 5.6], 12),
        note("•  MySQL host is host.docker.internal, not localhost: inside the n8n container, localhost is n8n itself\n•  Google says \"app not verified\"? Click Advanced -> Go to ... It is your own app"),
      ],
    },
    {
      title: "Import, Test, Publish",
      demo: "Upload 15_n8n/data/n8n_shop.xlsx to Google Drive -> Open with Google Sheets -> Save as Google Sheets",
      blocks: [
        { type: "cols", ratio: [1, 1], cols: [
          [
            { type: "heading", text: "Import a workflow" },
            { type: "steps", size: 12, titleSize: 12.5, items: [
              "Create workflow -> ... (top right) -> Import from File",
              "Pick the file, e.g. 15_1_enquiry_form_to_sheet.json",
              "Open each node with a warning: pick your credential",
              "Read the yellow note on the canvas",
            ] },
          ],
          [
            { type: "heading", text: "Test, then publish" },
            { type: "cards", size: 11.5, titleSize: 13, d: 0.34, items: [
              { icon: "FaPlay", title: "Execute workflow", lines: ["Runs once, while you watch", "Forms open on the Test URL", "Green tick = that node worked"] },
              { icon: "FaToggleOn", title: "Publish", lines: ["Runs by itself, every time", "Forms get a fixed address", "Timers fire on time"] },
            ] },
          ],
        ] },
        note("Google Sheets examples (15_1, 15_4, 15_8) use one spreadsheet with three tabs: upload data/n8n_shop.xlsx once (see the DEMO line)"),
      ],
    },
    {
      title: "15_1  Enquiry Form -> Google Sheet",
      demo: "15_n8n/15_1_enquiry_form_to_sheet.json",
      blocks: [
        intro("Someone fills in a form on the web. Their answers become a new row in a Google Sheet"),
        chain(["📝 Enquiry Form", "📗 Add to Sheet"]),
        todo(
          ["Import 15_1_enquiry_form_to_sheet.json", "Open Add to Sheet: pick your Google Sheets credential", "Pick the n8n shop spreadsheet (tab Enquiries)"],
          ["Click Execute workflow", "The form opens: fill it in", "Click Submit"],
        ),
        code(
`Date              Name      Email             Product  Question
2026-12-27 19:09  Asha Rao  asha@example.com  Mouse    My mouse stopped working. Can I return it?`, "Check it: a new row in the Enquiries tab", 9.5),
      ],
    },
    {
      title: "15_2  Leave Form -> Two Emails",
      demo: "15_n8n/15_2_leave_form_to_emails.json",
      blocks: [
        intro("One form, two emails. Inside an email, {{ $json.Name }} puts in the Name from the form"),
        chain(["📝 Leave Form", "📧 Email to Manager", "📧 Email to Applicant"]),
        todo(
          ["Import 15_2_leave_form_to_emails.json", "Email to Manager: change manager@example.com to your address", "Pick your Gmail credential in both email nodes"],
          ["Click Execute workflow", "Fill in the form with your own email", "Click Submit"],
        ),
        code(
`Leave request: James Carter (London)          <- to the manager
Your leave application has been received      <- to James`, "Check it: two emails in your inbox", 9.5),
      ],
    },
    {
      title: "15_3  Lead Form -> MySQL -> Three Kinds of Email",
      demo: "15_n8n/15_3_lead_form_to_mysql.json",
      blocks: [
        intro("The budget says how keen the buyer is. Every lead is saved, and each kind gets its own email"),
        chain(["📝 Lead Form", "✏️ Tidy Up", "🗄️ Save to MySQL", "🔀 Hot, Warm or Cold?", "📧 3 emails"]),
        todo(
          ["Import 15_3_lead_form_to_mysql.json", "Save to MySQL: pick your MySQL credential", "Pick Gmail in the three email nodes"],
          ["Click Execute workflow, fill in the form", "Use your own email", "Do it 3 times: one per budget"],
        ),
        code(
`docker exec -it mysql mysql -un8n -pn8npass shop
mysql> SELECT name, budget, segment FROM leads;
Priya Menon   Over $5,000       hot      <- "Our sales manager will call you today"
Ken Sato      $1,000 - $5,000   warm     <- "Here is our price list"
Maria Lopez   Under $1,000      cold     <- "You are now on our newsletter"`, "Check it: open MySQL, then type the query", 9.5),
      ],
    },
    {
      title: "15_4  Every Evening: Today's Sales -> Email",
      demo: "15_n8n/15_4_daily_sales_email.json",
      blocks: [
        intro("Nobody presses a button: a timer starts it every day at 7 pm"),
        chain(["⏰ Every Day at 7 PM", "📗 Get Sales Rows", "🔎 Only Today", "➕ Total and Count", "📧 Summary Email"]),
        todo(
          ["Import 15_4_daily_sales_email.json", "Get Sales Rows: pick your spreadsheet", "Summary Email: pick Gmail, change you@example.com", "In Daily-Sales, type today's date in a few rows (2026-12-27)"],
          ["Click Execute workflow – no need to wait for 7 pm", "Click each node: 7 rows -> 4 today -> 1 total", "Publish: now it runs every evening"],
        ),
        code(
`Today's sales: $1372
Sales for 27 Dec 2026, all branches   Total: $1372   Sales: 4`, "Check it: the email", 9.5),
      ],
    },
    {
      title: "15_5  Every Morning: Rain in London? -> Email",
      demo: "15_n8n/15_5_weather_alert.json",
      blocks: [
        intro("HTTP Request calls a web service (this one is free, no key). If it does not answer, n8n tries again, 3 times"),
        chain(["⏰ Every Day at 7 AM", "🌐 Get Weather", "✏️ Pick Two Numbers", "❓ Rain Likely?", "📧 Rain Alert"]),
        todo(
          ["Import 15_5_weather_alert.json", "Rain Alert: pick Gmail, change you@example.com", "Rain Likely?: change 60 to 0 while testing"],
          ["Click Execute workflow", "Click Get Weather: see the service's answer", "Change 0 back to 60, then Publish"],
        ),
        code(
`Pick Two Numbers:   rain_chance 6    max_temp 11.2
Rain Likely? (0):   yes  ->  email "London: 6% chance of rain today"`, "Check it", 9.5),
      ],
    },
    {
      title: "15_6  Your Own API: a New Support Ticket",
      demo: "15_n8n/15_6_ticket_api.json",
      blocks: [
        intro("A webhook is an address that other programs can call. Here n8n becomes a small API that saves tickets"),
        chain(["🌐 New Ticket", "✏️ Make Ticket", "🗄️ Save to MySQL", "↩️ Reply"]),
        todo(
          ["Import 15_6_ticket_api.json", "Save to MySQL: pick your MySQL credential"],
          ["Click Execute workflow: n8n waits for one call", "Run the lines below in PowerShell", "After Publish: use /webhook/ticket (no -test)"],
        ),
        code(
`$body = @{ name = 'Asha Rao'; email = 'asha@example.com'; issue = 'My new mouse stopped clicking.' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri 'http://localhost:5678/webhook-test/ticket' \`
  -ContentType 'application/json' -Body $body
status  ticket_id
created TK-261227-1211`, "Check it: call it from PowerShell (then SELECT * FROM tickets;)", 9),
      ],
    },
    {
      title: "15_7  Invoice PDF -> AI -> MySQL",
      demo: "15_n8n/15_7_invoice_pdf_to_mysql.json   (invoices in 15_n8n/data/)",
      blocks: [
        intro("Two invoices, two layouts. In Read the Invoice you list five facts; the AI finds them in both"),
        chain(["📤 Upload Form", "📄 PDF to Text", "🤖 Read the Invoice (AI)", "🗄️ Save to MySQL", "✅ Done Page"]),
        todo(
          ["Import 15_7_invoice_pdf_to_mysql.json", "OpenAI Chat Model: pick your OpenAI credential", "Save to MySQL: pick your MySQL credential"],
          ["Click Execute workflow", "Upload data/invoice_new_york.pdf", "Run again with data/invoice_tokyo.pdf"],
        ),
        code(
`Page:  Saved invoice SE/7781 from Sakura Electronics K.K.: USD 948.2.
mysql> SELECT vendor, invoice_number, invoice_date, total, currency FROM invoices;
Hudson Office Supplies    HOS-2026-0412   2026-12-18   722.93   USD
Sakura Electronics K.K.   SE/7781         2026-12-22   948.20   USD`, "Check it", 9.5),
      ],
    },
    {
      title: "15_8  New Email -> AI Sorts It",
      demo: "15_n8n/15_8_ai_email_sorter.json   (test emails in 15_n8n/data/test_emails.txt)",
      blocks: [
        intro("The AI reads each new email and picks one of four groups. Each group gets its own Gmail label"),
        chain(["📥 New Email", "🤖 Sort with AI", "🏷️ Label: Order / Support / Billing / Junk", "📗 Log to Sheet"]),
        todo(
          ["In Gmail make 4 labels: Order, Support, Billing, Junk", "Import 15_8_ai_email_sorter.json; pick Gmail, OpenAI, Sheets", "In each Label node, pick its label"],
          ["Send yourself the 4 emails in test_emails.txt", "Click Execute workflow", "Publish: it checks for new mail every minute"],
        ),
        code(
`Price for 40 keyboards  -> Order        Charged twice  -> Billing
Mouse stopped working   -> Support      You WON!!!     -> Junk`, "Check it: the labels in Gmail, and the rows in the Email-Log tab", 9.5),
      ],
    },
    {
      title: "15_9  Month-End Accounts",
      demo: "15_n8n/15_9_month_end_accounts.json   (tables accounts and journal in shop_schema.sql)",
      blocks: [
        chain(["⏰ Monthly", "🗄️ Get Balances", "🧮 Trial Balance", "📗 Reports -> Sheet", "🤖 AI Note -> Email"]),
        todo(
          ["Run shop_schema.sql again (adds the journal)", "Import 15_9; pick MySQL, Sheets, OpenAI, Gmail", "Pick the Month: type 2026-12 (see the note)"],
          ["Click Execute workflow", "Open the three new tabs in your sheet", "Add a journal line with no credit: it stops"],
        ),
        note("•  Testing: in Pick the Month, type 2026-12. Before you Publish, put the expression back\n•  Every run adds the rows again: first delete that month's old rows from the three tabs", 12),
        code(
`Trial Balance:  debits $166000 = credits $166000        Net Profit: $4100 (last month -$150)
AI note:        "This month, sales were up $14000 compared to last month ..."`, "Check it: code does the sums, AI writes the words", 9.5),
      ],
    },
    {
      title: "Your n8n on the Internet (ngrok)",
      demo: "ngrok http 5678   ->   open https://<your-name>.ngrok-free.dev/form/enquiry on your phone",
      blocks: [
        intro("Your n8n runs on your PC. ngrok gives it a public address, free, so forms work from any phone"),
        chain(["📱 Phone", "🌐 <your-name>.ngrok-free.dev", "🔒 ngrok on your PC", "⚙️ n8n :5678"]),
        code(
`ngrok config add-authtoken <your-token>      # once: free sign-up at ngrok.com, token on the dashboard
ngrok http 5678                              # leave it running; it shows your address

# once: start n8n again with that address, so the links it shows use it
docker stop n8n; docker rm n8n
docker run -d --name n8n -p 5678:5678 -e WEBHOOK_URL=https://<your-name>.ngrok-free.dev/ \`
  -e N8N_PROXY_HOPS=1 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n`, "PowerShell (full steps in the README)", 9),
        note("•  A browser first sees an ngrok page: click Visit Site\n•  Anyone with the address can reach your forms: use a strong password, and press Ctrl+C after class"),
      ],
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Library Workflows in n8n",
      demo: "15_n8n/15_10_exercise_library.md   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library, with branches in London, New York and Tokyo.",
      whyTitle: "Your problems",
      why: ["1. A \"suggest a book\" form -> a sheet (like 15_1).", "2. A join form -> two emails (like 15_2).", "3. Book requests -> MySQL -> email to the branch (like 15_3).", "4. A 9 am reminder for books due today (like 15_4).", "5. Your own renewal API (like 15_6).", "6. AI sorts member emails (like 15_8)."],
      exampleTitle: "To get started",
      trace:
`Open 15_n8n/15_10_exercise_library.md

Each problem says which example to copy.
Start from that example's workflow:
  import it, rename it, change the nodes.

Branches:  London, New York, Tokyo
Money:     dollars`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Module 15 Summary",
      subtitle: "What you built",
      built: [
        { tag: "15_1/2", title: "Forms", text: "A form fills a sheet; a form sends emails" },
        { tag: "15_3", title: "Save and choose", text: "MySQL, then a different path for each kind" },
        { tag: "15_4/5", title: "Timers", text: "A daily summary; a web service call" },
        { tag: "15_6", title: "Your own API", text: "A webhook saves a ticket and replies" },
        { tag: "15_7/8", title: "AI reads and sorts", text: "Invoice facts; a label for each email" },
        { tag: "15_9", title: "Month-end", text: "Code does the sums, AI writes the note" },
      ],
      takeaways: [
        "A trigger starts it; each node does one step",
        "Execute workflow to test; Publish to run it for real",
        "Click a node to see its data",
        "{{ }} puts data from earlier nodes in",
        "Let code do the sums; let AI write the words",
        "ngrok puts your n8n on the internet",
      ],
      next: "Module 16: Guardrails: NeMo, Guardrails AI and Safety",
    },
  ],
};
