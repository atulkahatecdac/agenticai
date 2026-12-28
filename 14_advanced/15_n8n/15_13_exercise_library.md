# Exercise – module 15 (case study: WorldReads Library)

No solution is given. Build these workflows in your own n8n, with the setup from this module's README.
Each problem uses the same nodes as one of the examples 15_1 to 15_12, so look back at that example when you
get stuck. The library has branches in London, New York and Tokyo; money is in dollars.

## Problem 1 – "Suggest a book" form (like 15_1)

Make a Google Sheet tab **Suggestions** with the columns `Date, Name, Card number, Title, Author`.
A form with those fields (no Date: the workflow fills in the date and time) adds one row per suggestion.

## Problem 2 – new member emails (like 15_2)

A "Join the library" form: name, email, branch (London, New York or Tokyo). Send one email to the librarian
("New member at the London branch: ...") and one welcome email to the new member.

## Problem 3 – book requests by branch (like 15_3)

A "Request a book" form: name, email, title, branch. Save each request in a MySQL table `requests`
(you write the `CREATE TABLE`). Then use a **Switch** on the branch, so each request is emailed to that branch's
librarian (use three addresses of your own, such as you+london@gmail.com).

## Problem 4 – a 9 am reminder for books due today (like 15_4)

Make a sheet tab **Loans** with `Member, Email, Book, Due date` and four rows (two of them due today).
Every morning at 9 am, read the tab, keep only the loans due today, and send one reminder email per loan.

## Problem 5 – your own renewal API (like 15_6)

`POST /webhook/renew` with `{ "card": "...", "book": "..." }` saves a row in a MySQL table `renewals` and replies
with `{ "status": "renewed", "new_due_date": "..." }`, 14 days from today. Call it from PowerShell.

## Problem 6 – sort member emails with AI (like 15_8)

Emails to the library are sorted by AI into **Praise**, **Complaint**, **Book request** or **Junk**. Give each
email its Gmail label and add a row to a sheet tab **Library-Email-Log**. Write four test emails of your own.

## Problem 7 – approve expensive book orders (like 15_10)

An "Order a book for the library" form: name, email, title, price. Up to $50 is ordered at once. Over $50, the head
librarian gets an email with Approve and Decline buttons. Save every order and its status in a MySQL table `orders`.

## Problem 8 – a library helper that searches ChromaDB (like 15_11)

Upload `library_case/library_faq.csv` into a ChromaDB collection `library_faq` (check its column names first). Then
build a chat with an AI agent that has the FAQ search as its tool. Test one question it must search for, and one
greeting where it should not.

## Problem 9 – guardrails for the library helper (like 15_12)

Members sometimes type their phone number or email in the chat: hide both. Stop attacks before the agent runs. The
agent knows the staff door code DOOR-77: it must never appear in an answer. Write four test messages of your own.

Export your workflows as JSON (without credentials) next to this file when you are done.
