# Two more ways to keep values together. You will use them less often than lists.

# Step 1: a tuple is a list that can't be changed. It uses round brackets.
order = (102, "Mouse", 799)
print(order[1])

# Step 2: take it apart into three variables in one line
order_id, product, amount = order
print(f"Order {order_id}: {product}, Rs {amount}")

# Step 3: a set keeps each value only once. It uses curly brackets.
cities = {"Pune", "Mumbai", "Pune", "Delhi", "Pune"}
print(len(cities), "different cities")
print(sorted(cities))           # a set has no order of its own, so we sort it

# Step 4: remove repeats from a list
visitors = ["Asha", "Rahul", "Asha", "Neha", "Rahul"]
print("Visits         :", len(visitors))
print("Different people:", len(set(visitors)))

# Step 5: compare two sets
bought_in_october = {"Asha", "Neha"}
bought_in_november = {"Asha", "Rahul"}
print("In both months:", bought_in_october & bought_in_november)
print("Only October  :", bought_in_october - bought_in_november)
