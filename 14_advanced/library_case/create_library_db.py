# The practice case study: WorldReads Library, with branches in London, New York and Tokyo.
# Creates library.db (members, books, loans) next to this script.
# Every module's exercise uses it - run this once:  python create_library_db.py
# "Today" in the case study is 5 Dec 2026. Money is in US dollars.

import sqlite3
from pathlib import Path

con = sqlite3.connect(Path(__file__).parent / "library.db")
con.executescript("""
DROP TABLE IF EXISTS loans;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS members;
CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT, phone TEXT, card TEXT, branch TEXT);
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, author TEXT, category TEXT,
                    branch TEXT, copies_available INTEGER, price REAL);
CREATE TABLE loans (id INTEGER PRIMARY KEY, member_id INTEGER, book_id INTEGER,
                    loan_date TEXT, due_date TEXT, returned_date TEXT, renewals INTEGER);
""")
con.executemany("INSERT INTO members VALUES (?, ?, ?, ?, ?)", [
    (1, "Emma Clarke", "+44 20 7946 0011", "Adult", "London"),
    (2, "Daniel Brooks", "+1 212 555 0142", "Student", "New York"),
    (3, "Aiko Tanaka", "+81 3 5555 0123", "Adult", "Tokyo"),
    (4, "Leo Clarke", "+44 20 7946 0011", "Child", "London"),
])
con.executemany("INSERT INTO books VALUES (?, ?, ?, ?, ?, ?, ?)", [
    (1, "Pride and Prejudice", "Jane Austen", "Fiction", "London", 0, 12),
    (2, "The Old Man and the Sea", "Ernest Hemingway", "Fiction", "New York", 2, 10),
    (3, "Python Crash Course", "Eric Matthes", "Computers", "Tokyo", 1, 40),
    (4, "Persuasion", "Jane Austen", "Fiction", "London", 3, 9),
    (5, "Sapiens", "Yuval Noah Harari", "History", "New York", 0, 18),
    (6, "The Gruffalo", "Julia Donaldson", "Children", "London", 4, 8),
])
con.executemany("INSERT INTO loans VALUES (?, ?, ?, ?, ?, ?, ?)", [
    (1, 1, 1, "2026-11-10", "2026-11-24", None, 0),            # Emma: Pride and Prejudice, overdue
    (2, 1, 4, "2026-11-28", "2026-12-12", None, 1),            # Emma: Persuasion, renewed once
    (3, 2, 3, "2026-11-01", "2026-11-15", "2026-11-20", 0),    # Daniel: returned 5 days late
    (4, 3, 5, "2026-11-25", "2026-12-09", None, 2),            # Aiko: Sapiens, no renewals left
    (5, 4, 6, "2026-12-01", "2026-12-15", None, 0),            # Leo: The Gruffalo
])
con.commit()
con.close()
print("library.db created")
