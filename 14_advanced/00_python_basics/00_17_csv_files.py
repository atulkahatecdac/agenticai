# A CSV file is a table saved as plain text: one row per line, commas between the columns.
# Excel and Google Sheets can both open it and save it.
import csv
import os

FOLDER = os.path.dirname(os.path.abspath(__file__))
SALES = os.path.join(FOLDER, "data", "sales.csv")
MOUSE_SALES = os.path.join(FOLDER, "mouse_sales.csv")

# Step 1: read the file. Every row becomes a dictionary; the names come from the first line.
with open(SALES, encoding="utf-8") as file:
    rows = list(csv.DictReader(file))

print("Rows:", len(rows))
print(rows[0])

# Step 2: everything in a CSV file is text, so turn numbers into numbers before the maths
total = 0
for row in rows:
    total = total + int(row["quantity"]) * int(row["price"])
print(f"Sales this week: Rs {total:,}")

# Step 3: how many of each product did we sell?
sold = {}
for row in rows:
    product = row["product"]
    sold[product] = sold.get(product, 0) + int(row["quantity"])
print(sold)

# Step 4: save only the mouse rows in a new file
mouse_rows = [row for row in rows if row["product"] == "Mouse"]
with open(MOUSE_SALES, "w", encoding="utf-8", newline="") as file:
    writer = csv.DictWriter(file, fieldnames=["day", "product", "city", "quantity", "price"])
    writer.writeheader()
    writer.writerows(mouse_rows)
print("Saved", len(mouse_rows), "rows in mouse_sales.csv")
