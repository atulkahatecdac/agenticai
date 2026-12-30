# EXERCISE - module 00 (case study: WorldReads Library). No solution is given.
# Uses only what this module taught. No AI and no API key needed.
#
# WorldReads is a public library with branches in London, New York and Tokyo. Money is in US dollars.
# A book is lent for 14 days. The small list below is enough for this exercise.
#
# Problem 1 - warm up (00_1 to 00_4)
#   Make variables for one book: title, author, price. Print one sentence about it with an f-string.
#
# Problem 2 - decisions and loops (00_6, 00_7, 00_11)
#   Print every loan on its own line. After it, write "LATE" if days_kept is more than 14, else "ok".
#
# Problem 3 - functions (00_13)
#   Write days_late(days_kept). It returns 0 when the book is not late.
#   Write fine(days_kept): 0.50 dollars for each late day, but never more than 20 dollars.
#
# Problem 4 - count (00_10)
#   Make a dictionary with the number of loans per branch.
#
# Problem 5 - errors (00_19)
#   Ask for a loan number with input() and print its title.
#   Handle both: the person types letters, and the loan number doesn't exist.
#
# Problem 6 - files (00_18)
#   Save the late loans in late_loans.json.
#
# Extra - only if you enjoyed 00_22
#   Run  python ../library_case/create_library_db.py  and print all the books at the London branch.
#
# Expected output, roughly:
#   1 Emma Clarke - Pride and Prejudice: LATE
#   2 Emma Clarke - Persuasion: ok
#   ...
#   Emma's fine: $5.50

loans = [
    {"id": 1, "member": "Emma Clarke", "title": "Pride and Prejudice", "branch": "London", "days_kept": 25},
    {"id": 2, "member": "Emma Clarke", "title": "Persuasion", "branch": "London", "days_kept": 7},
    {"id": 3, "member": "Aiko Tanaka", "title": "Sapiens", "branch": "New York", "days_kept": 10},
    {"id": 4, "member": "Daniel Brooks", "title": "Python Crash Course", "branch": "Tokyo", "days_kept": 19},
]

# Problem 1 - TODO


# Problem 2 - TODO


# Problem 3
def days_late(days_kept):
    pass   # TODO


def fine(days_kept):
    pass   # TODO


# Problem 4 - TODO


# Problem 5 - TODO


# Problem 6 - TODO
