# Module 15 – Low-Code Automation with n8n

Eight small n8n workflows, easiest first. Each one has 2 to 7 nodes and gets one slide in the deck with the same
three parts: **Set it up**, **Test it**, **Check it**. Some save to a Google Sheet, some to MySQL, and the last two
use AI (OpenAI `gpt-4o-mini`).

| # | File | What it does | Saves to |
|---|---|---|---|
| 15_1 | `15_1_enquiry_form_to_sheet.json` | Enquiry form -> new row in a sheet | Google Sheet (Enquiries) |
| 15_2 | `15_2_leave_form_to_emails.json` | Leave form -> email to the manager + email to the person who applied | Gmail |
| 15_3 | `15_3_lead_form_to_mysql.json` | Lead form -> tidy up + hot/warm/cold -> MySQL -> a different email for each | MySQL `leads` |
| 15_4 | `15_4_daily_sales_email.json` | Every day at 7 pm -> today's sales from a sheet -> total -> email | Gmail |
| 15_5 | `15_5_weather_alert.json` | Every day at 7 am -> London weather (free API, no key) -> rain likely? -> email | Gmail |
| 15_6 | `15_6_ticket_api.json` | Your own API: `POST /webhook/ticket` -> MySQL -> JSON reply | MySQL `tickets` |
| 15_7 | `15_7_invoice_pdf_to_mysql.json` | Upload an invoice PDF -> AI reads 5 fields -> MySQL -> "saved" page | MySQL `invoices` |
| 15_8 | `15_8_ai_email_sorter.json` | New email -> AI sorts it (Order, Support, Billing, Junk) -> Gmail label -> row in a sheet | Google Sheet (Email-Log) |

| Other files | |
|---|---|
| `shop_schema.sql` | Creates the MySQL database `shop` with the tables `leads`, `tickets` and `invoices` |
| `data/n8n_shop.xlsx` | One spreadsheet with three tabs: Enquiries (15_1), Daily-Sales (15_4), Email-Log (15_8) |
| `data/invoice_new_york.pdf`, `data/invoice_tokyo.pdf` | Two invoices with different layouts (15_7) |
| `data/test_emails.txt` | Four test emails for 15_8, with the label the AI should pick |
| `15_9_exercise_library.md` | The exercise (WorldReads Library), no solution |

The workflow files contain no keys and no addresses of yours. Each one has a yellow note on the canvas with its
own steps.

## Setup (once)

### 1. Start n8n and MySQL (PowerShell)

```powershell
docker volume create n8n_data
docker run -d --name n8n -p 5678:5678 `
  -e GENERIC_TIMEZONE=Europe/London -e TZ=Europe/London `
  -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n

docker volume create mysql_data
docker run -d --name mysql -p 3306:3306 `
  -e MYSQL_ROOT_PASSWORD=root123 -e MYSQL_USER=n8n -e MYSQL_PASSWORD=n8npass `
  -v mysql_data:/var/lib/mysql mysql:8.4
```

Put your own time zone in both places (for example `Asia/Kolkata` or `America/New_York`), so "every day at 7 pm"
means 7 pm where you are. Open http://localhost:5678 and create the owner account.

Wait about 20 seconds after starting MySQL, then load the tables (in this folder):

```powershell
Get-Content shop_schema.sql | docker exec -i mysql mysql -uroot -proot123
```

Running it again empties the three tables. Next time, start both containers with `docker start n8n mysql`.

### 2. Google sign-in (for Gmail and Google Sheets)

1. Go to https://console.cloud.google.com and create a project.
2. **APIs & Services -> Library**: turn on the **Gmail API**, the **Google Sheets API** and the **Google Drive API**.
3. **OAuth consent screen**: choose External, and add your own Gmail address under **Test users**.
4. **Credentials -> Create credentials -> OAuth client ID -> Web application**. Under Authorized redirect URIs add
   `http://localhost:5678/rest/oauth2-credential/callback`. Copy the client ID and the client secret.

### 3. Credentials in n8n

In n8n: **Credentials -> Add credential**, one of each:

| Credential | What to enter |
|---|---|
| Gmail OAuth2 API | the client ID and secret from step 2, then **Sign in with Google** |
| Google Sheets OAuth2 API | the same client ID and secret, then **Sign in with Google** |
| MySQL | Host `host.docker.internal` (not `localhost`: inside the n8n container that is n8n itself), Database `shop`, User `n8n`, Password `n8npass`, Port `3306` |
| OpenAI | an API key from platform.openai.com -> API keys (add a little billing credit) |

Google says "app not verified"? Click **Advanced -> Go to ... (unsafe)**. It is your own app.

### 4. The spreadsheet

Upload `data/n8n_shop.xlsx` to Google Drive, then **Open with -> Google Sheets** and **File -> Save as Google
Sheets**. Keep the tab names (Enquiries, Daily-Sales, Email-Log) and the header rows: the workflows write into
those columns.

### 5. Import a workflow

In n8n: **Create workflow -> ... (top right) -> Import from File** and pick the JSON file. Then open every node
that shows a warning and pick your credential.

- **Execute workflow** runs it once, while you watch. Forms open on their *Test URL*.
- **Publish** makes it run by itself: forms and webhooks get a fixed *Production URL*, schedules fire on time.
- Each node shows a green tick when it worked. Click a node to see the data that came in and went out.

## Running the examples

**15_1 – Enquiry form -> sheet.** In **Add to Sheet** pick your spreadsheet. Execute workflow, fill in the form.
A new row appears in the Enquiries tab.

**15_2 – Leave form -> two emails.** In **Email to Manager** change `manager@example.com` to your own address.
Execute workflow and fill in the form with your own email. Two emails arrive.

**15_3 – Lead form -> MySQL -> three kinds of email.** Execute workflow and fill in the form with your own email.
Do it three times, once for each budget: Over $5,000 is hot, $1,000 - $5,000 is warm, under $1,000 is cold.
Each lead gets a different email. Check the table (open MySQL in its container, then type the query):

```
docker exec -it mysql mysql -un8n -pn8npass shop
mysql> SELECT name, budget, segment FROM leads;
mysql> exit
```

**15_4 – Daily sales email.** In the Daily-Sales tab, change the date in a few rows to today's date, written like
2026-12-27. In **Summary Email** change `you@example.com`. Click Execute workflow (you don't have to wait for
7 pm). The email gives the total and the number of sales for today.

**15_5 – Weather alert.** In **Rain Alert** change `you@example.com`. On a dry day nothing is sent: to see the
email, set the number in **Rain Likely?** from 60 to 0, run it, then set it back.

**15_6 – Your own API.** Click **Execute workflow** (n8n now waits for one call), then in PowerShell:

```powershell
$body = @{ name = 'Asha Rao'; email = 'asha@example.com'; issue = 'My new mouse stopped clicking.' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri 'http://localhost:5678/webhook-test/ticket' `
  -ContentType 'application/json' -Body $body
# status  ticket_id
# ------  ---------
# created TK-261227-1211
```

After you Publish, call `/webhook/ticket` instead of `/webhook-test/ticket`. Check with
`SELECT * FROM tickets;` as in 15_3.

**15_7 – Invoice PDF -> AI -> MySQL.** Execute workflow, upload `data/invoice_new_york.pdf`, then run it again
with `data/invoice_tokyo.pdf`. The two invoices look different, but the AI finds the same five fields in both:

```
mysql> SELECT vendor, invoice_number, invoice_date, total, currency FROM invoices;
Hudson Office Supplies    HOS-2026-0412  2026-12-18  722.93  USD
Sakura Electronics K.K.   SE/7781        2026-12-22  948.20  USD
```

**15_8 – AI email sorter.** In Gmail make four labels: Order, Support, Billing, Junk (Gmail keeps the name
"Spam" for itself). In each **Label** node pick its label from the list. Send yourself the four emails in
`data/test_emails.txt`, then Execute workflow. Each email gets a label, and the Email-Log tab gets one row per
email with the category. After you Publish, n8n checks for new unread mail every minute.

AI answers can vary a little from run to run.

## Your local n8n on a public internet address (ngrok, free)

ngrok gives your local n8n a public `https://<your-name>.ngrok-free.dev` address, so a form or a webhook works
from a phone or from another website. A free account is enough, and the address stays the same every time.
ngrok only makes an outgoing connection from your PC, so you do not change your router or firewall.

**1. Once:** sign up at ngrok.com (free). Install ngrok (`winget install ngrok.ngrok`, or from the Microsoft
Store). Copy your authtoken from the dashboard (Your Authtoken):

```powershell
ngrok config add-authtoken <your-token>
```

**2. Start the tunnel** and leave it running:

```powershell
ngrok http 5678
# Forwarding   https://<your-name>.ngrok-free.dev -> http://localhost:5678
```

**3. Once: tell n8n its public address**, so the form and webhook links it shows use it. This recreates the n8n
container; your workflows and credentials stay in the `n8n_data` volume.

```powershell
docker stop n8n; docker rm n8n
docker run -d --name n8n -p 5678:5678 `
  -e GENERIC_TIMEZONE=Europe/London -e TZ=Europe/London `
  -e WEBHOOK_URL=https://<your-name>.ngrok-free.dev/ -e N8N_PROXY_HOPS=1 `
  -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

**4. Try it** from your phone (on mobile data, not your Wi-Fi): publish 15_1 and open
`https://<your-name>.ngrok-free.dev/form/enquiry`. On the free plan a browser first sees an ngrok page
("You are about to visit ..."): click **Visit Site**. Calls from programs, such as 15_6's
`Invoke-RestMethod`, go straight through.

**5. Stop** with Ctrl+C in the ngrok window.

Anyone with the address reaches your n8n login page and your published forms and webhooks. Use a strong owner
password and stop ngrok when the class ends.

## Exercise

`15_9_exercise_library.md` – practice on the second case study (WorldReads Library). No solution is given.
