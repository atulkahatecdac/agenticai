# A dictionary stores pairs: a name and its value - like a form that has been filled in.
# In a list you look things up by position. In a dictionary you look them up by name.

# Step 1: one order as a dictionary
order = {
    "id": 102,
    "customer": "Asha Rao",
    "product": "Mouse",
    "amount": 799,
}
print(order)

# Step 2: get one value by its name
print(order["product"])
print(f"{order['customer']} paid Rs {order['amount']}.")

# Step 3: add a new pair, and change an old one
order["status"] = "Shipped"
order["status"] = "Delivered"
print(order["status"])

# Step 4: asking for a name that isn't there with [ ] stops the program with an error.
# .get() is gentler: it gives back None (nothing), or a value you choose.
print(order.get("phone"))
print(order.get("phone", "no phone number"))
print("phone" in order)

# Step 5: go through all the pairs
for name, value in order.items():
    print(f"{name:10} {value}")        # :10 makes every name 10 characters wide

# Step 6: a dictionary as a price list
prices = {"Mouse": 799, "Keyboard": 2499, "Laptop": 65000}
total = 0
for product in ["Mouse", "Laptop"]:
    total = total + prices[product]
print("Total: Rs", total)

# Step 7: count things
counts = {}
for product in ["Mouse", "Laptop", "Mouse", "Mouse"]:
    counts[product] = counts.get(product, 0) + 1
print(counts)
