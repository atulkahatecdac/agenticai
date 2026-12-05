# Exercise – module 15 (case study: WorldReads Library)

No solution is given. Build these workflows in your own n8n (the Docker setup from this module's README),
using the nodes this module taught: Form Trigger, Webhook, HTTP Request (with retries), OpenAI, Google Sheets,
IF / Switch, Schedule Trigger, an error workflow.

The case study's data is in `../library_case/` (`library_rules.txt`, `library_faq.csv`).

## Problem 1 – "Suggest a book" form

A Form Trigger with: member name, member card number, book title, author, why the library should buy it.
Each answer becomes a row in a Google Sheet called **Book Suggestions** (add a `received_at` column).

## Problem 2 – sort and answer the suggestions

After the Sheet row is added, send the suggestion to the OpenAI node with a JSON schema:
`{"category": "Fiction|Biography|Computers|History|Children|Other", "priority": "high|normal", "reply": "..."}`.
High priority when more than one member has suggested the same title (look it up in the Sheet first).
Write the category and priority back to the row, and email (or Slack) the `reply` to the librarian.

## Problem 3 – a daily overdue reminder

A Schedule Trigger at 9 am, Tuesday to Sunday. Call the LangGraph or FastAPI service from earlier modules
(or a Code node with the loans below) and send one reminder per overdue loan. Skip child cards: they pay no fines.

```
member, card, book, due_date
Emma Clarke, Adult, Pride and Prejudice, 2026-11-24
Leo Clarke, Child, The Gruffalo, 2026-11-20
```

## Problem 4 – when something breaks

Make the HTTP Request in Problem 3 retry 3 times, then fall back to "service down" in the Sheet.
Connect an error workflow that posts the failed workflow's name and error message to Slack.

Export your workflows as JSON (without credentials) next to this file when you are done.
