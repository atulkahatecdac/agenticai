# A database keeps data in tables, like sheets in Excel, and answers questions about it.
# SQLite comes with Python. The whole database is one file.
import os
import sqlite3

FOLDER = os.path.dirname(os.path.abspath(__file__))

# Step 1: open the database (Python makes the file if it isn't there)
db = sqlite3.connect(os.path.join(FOLDER, "practice.db"))

# Step 2: make an empty table. We remove the old one, so the script can run again.
db.execute("DROP TABLE IF EXISTS orders")
db.execute("CREATE TABLE orders (id INTEGER, customer TEXT, product TEXT, amount INTEGER, status TEXT)")

# Step 3: ADD rows. The ? marks are blanks; Python fills them in safely.
db.execute("INSERT INTO orders VALUES (?, ?, ?, ?, ?)", (101, "Asha Rao", "Laptop", 65000, "Delivered"))
db.execute("INSERT INTO orders VALUES (?, ?, ?, ?, ?)", (102, "Asha Rao", "Mouse", 799, "Delivered"))
db.execute("INSERT INTO orders VALUES (?, ?, ?, ?, ?)", (103, "Rahul Sharma", "Mobile", 24999, "Shipped"))

# Step 4: READ all the rows. * means "all columns".
print("All orders:")
for row in db.execute("SELECT * FROM orders"):
    print(row)

# Step 5: READ only some rows
print("Asha's orders:")
name = "Asha Rao"
for row in db.execute("SELECT id, product FROM orders WHERE customer = ?", (name,)):
    print(row)

# Step 6: CHANGE a row
db.execute("UPDATE orders SET status = ? WHERE id = ?", ("Delivered", 103))
print("Order 103:", db.execute("SELECT status FROM orders WHERE id = 103").fetchone())

# Step 7: DELETE a row
db.execute("DELETE FROM orders WHERE id = ?", (101,))
print("Orders left:", db.execute("SELECT COUNT(*) FROM orders").fetchone())

# Step 8: save the changes and close. Without commit() they are lost!
db.commit()
db.close()
