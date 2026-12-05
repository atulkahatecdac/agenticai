# EXERCISE - module 12 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: reflection with a checklist, plan -> step -> re-plan,
# episodic memory of past cases, learning from mistakes.
# Data: ../library_case/
#
# Problem 1 - reflection
#   Draft an overdue reminder for Emma Clarke (Pride and Prejudice, due 24 Nov 2026, today 5 Dec).
#   A critic checks it against CHECKLIST and the writer fixes it, at most 3 rounds.
#   Print every draft and every critique.
#
# Problem 2 - plan, do, re-plan
#   Task: "Daniel wants to borrow Sapiens and Python Crash Course this week."
#   The planner writes steps; each step may call find_book(title) or member_fines(name).
#   Sapiens has no copies, so after that step the plan must change (offer a reservation).
#
# Problem 3 - episodic memory
#   Store the 4 PAST_CASES. For a new request, recall the 2 most similar cases and
#   show them to the LLM before it replies. Test: "My grandmother was ill, can my
#   $7 fine be waived?"

CHECKLIST = [
    "Uses the member's name",
    "Names the book and the due date",
    "States the fine correctly ($0.50 a day, at most $20)",
    "Mentions renewing or returning at any branch",
    "Under 80 words, polite, no threats",
]

PAST_CASES = [
    "Member in hospital for a week, fine $4: waived by the branch librarian.",
    "Member forgot, fine $3: not waived, paid at the counter.",
    "Family emergency, fine $15: sent to the chief librarian, waived.",
    "Child card, book 10 days late: no fine (child members pay no fines).",
]

# Problem 1 - TODO
# Problem 2 - TODO
# Problem 3 - TODO
