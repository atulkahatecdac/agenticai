# A list of dictionaries: many orders, each with the same names.
# This is how most data arrives - from websites, databases and AI models.

# Step 1: three orders
orders = [
    {"id": 101, "customer": "Asha Rao", "product": "Laptop", "amount": 65000},
    {"id": 102, "customer": "Asha Rao", "product": "Mouse", "amount": 799},
    {"id": 103, "customer": "Rahul Sharma", "product": "Mobile", "amount": 24999},
]

# Step 2: pick the second order (position 1), then one value from it
print(orders[1])
print(orders[1]["product"])

# Step 3: go through all of them
for order in orders:
    print(order["id"], order["customer"], "-", order["product"])

# Step 4: add up Asha's orders
total = 0
for order in orders:
    if order["customer"] == "Asha Rao":
        total = total + order["amount"]
print("Asha spent Rs", total)

# Step 5: find one order
for order in orders:
    if order["id"] == 103:
        print("Found:", order["product"])

# Step 6: make a new list from an old one - first the long way
products = []
for order in orders:
    products.append(order["product"])
print(products)

# ... then the short way. Read it as: "give me the product, for every order in orders".
products = [order["product"] for order in orders]
print(products)

# The short way with a condition: only the big orders
big_orders = [order["id"] for order in orders if order["amount"] > 10000]
print("Big orders:", big_orders)

# Step 7: an AI chat is also a list of dictionaries. You will see this shape in module 03.
messages = [
    {"role": "system", "content": "You are a helpful shop assistant."},
    {"role": "user", "content": "Where is my mouse?"},
]
for message in messages:
    print(message["role"], "says:", message["content"])
