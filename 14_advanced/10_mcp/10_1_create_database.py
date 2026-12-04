"""10_1 - Create the shop database (plain Python, no MCP yet)."""
import sqlite3
from pathlib import Path

con = sqlite3.connect(Path(__file__).parent / "shop.db")
con.executescript("""
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER,
    product TEXT,
    amount REAL,
    status TEXT,
    order_date TEXT
);
""")
con.executemany("INSERT INTO customers VALUES (?, ?)", [
    (1, "Asha Rao"), (2, "Rahul Sharma"), (3, "Neha Patil"),
])
con.executemany("INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?)", [
    (101, 1, "Laptop",   65000, "Delivered", "2025-08-14"),
    (102, 1, "Mouse",      799, "Delivered", "2026-11-20"),
    (103, 2, "Mobile",   24999, "Shipped",   "2026-11-28"),
    (104, 3, "Keyboard",  2499, "Delivered", "2026-10-05"),
])
con.commit()
con.close()
print("shop.db created")
