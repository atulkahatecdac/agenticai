# A list keeps many values in one place, in order. It is written with square brackets.

# Step 1: make a list
basket = ["Mouse", "Keyboard", "Laptop"]
print(basket)
print("Items in the basket:", len(basket))

# Step 2: pick one item by its position. Python counts from 0, not from 1!
print("First :", basket[0])
print("Second:", basket[1])
print("Last  :", basket[-1])        # -1 means "the last one"

# Step 3: add, change and remove
basket.append("Mobile")             # add to the end
print(basket)
basket[0] = "Wireless mouse"        # change the first item
print(basket)
basket.remove("Laptop")             # remove by name
print(basket)

# Step 4: take a part of a list. The end position is NOT included.
prices = [799, 2499, 24999, 65000]
print("First two:", prices[0:2])
print("Last two :", prices[-2:])

# Step 5: is something in the list?
print("Keyboard" in basket)
print("Printer" in basket)

# Step 6: questions about a list of numbers
print("Total   :", sum(prices))
print("Cheapest:", min(prices))
print("Dearest :", max(prices))
print("Average :", sum(prices) / len(prices))

# Step 7: put a list in order
names = ["Neha", "Asha", "Rahul"]
print(sorted(names))
print(sorted(prices, reverse=True))  # biggest first
