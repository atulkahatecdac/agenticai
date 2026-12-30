# pandas works with whole tables at once, like Excel inside Python.
# matplotlib draws charts. Both are installed with the course's requirements.txt.
import os
import matplotlib.pyplot as plt
import pandas as pd

FOLDER = os.path.dirname(os.path.abspath(__file__))

# Step 1: read the CSV file into a table
sales = pd.read_csv(os.path.join(FOLDER, "data", "sales.csv"))

# Step 2: always look at the data first
print(sales.head(3))                       # the first 3 rows
print("Rows and columns:", sales.shape)

# Step 3: make a new column. No loop needed: it works on every row at once.
sales["total"] = sales["quantity"] * sales["price"]
print(sales[["product", "quantity", "price", "total"]].head(3))

# Step 4: quick answers about one column
print("Total sales :", sales["total"].sum())
print("Average sale:", sales["total"].mean())
print("Biggest sale:", sales["total"].max())

# Step 5: keep only some rows
print(sales[sales["city"] == "Delhi"])

# Step 6: one total per product, biggest first
by_product = sales.groupby("product")["total"].sum().sort_values(ascending=False)
print(by_product)

# Step 7: draw a bar chart and save it as a picture
by_product.plot(kind="bar", title="Sales this week (Rs)", color="#1A7F8E", rot=0, figsize=(6, 3.6))
plt.tight_layout()
plt.savefig(os.path.join(FOLDER, "sales_chart.png"), dpi=150)
print("Saved sales_chart.png")
