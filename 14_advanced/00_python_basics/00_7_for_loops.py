# A "for" loop does the same thing for every item in a list.

# Step 1: greet three customers without writing print() three times
customers = ["Asha", "Rahul", "Neha"]
for customer in customers:
    print(f"Hello, {customer}!")
print("Done.")                  # not moved to the right, so it runs once, at the end

# Step 2: add up prices. Start at 0 and add one price each time round.
prices = [799, 2499, 24999]
total = 0
for price in prices:
    total = total + price
    print(f"Added {price}, total is now {total}")

# Step 3: a decision inside a loop
for price in prices:
    if price > 999:
        print(price, "-> free delivery")
    else:
        print(price, "-> add Rs 49")

# Step 4: repeat a fixed number of times. range(1, 4) gives 1, 2, 3 - it stops BEFORE 4.
for number in range(1, 4):
    print("Try number", number)

# Step 5: number the items while you loop
for number, customer in enumerate(customers, start=1):
    print(number, customer)

# Step 6: break stops the loop early, continue jumps to the next item
for customer in ["Asha", "", "Rahul", "STOP", "Neha"]:
    if customer == "":
        continue                # empty name: skip it
    if customer == "STOP":
        break                   # leave the loop, so Neha is never reached
    print("Sending an email to", customer)

# Step 7: a loop inside a loop - every product with every colour
for product in ["Mouse", "Keyboard"]:
    for colour in ["black", "white"]:
        print(colour, product)
