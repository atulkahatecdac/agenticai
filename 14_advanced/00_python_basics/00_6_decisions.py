# Making decisions: "if this is true, do that".

# Step 1: a comparison gives True or False
amount = 799
print("More than 999?", amount > 999)
print("Less than 999?", amount < 999)
print("Exactly 799?  ", amount == 799)     # two equal signs ask a question
print("Not 799?      ", amount != 799)     # != means "is not equal to"

# Step 2: if / else - two paths
# The lines that belong to the "if" are moved 4 spaces to the right.
if amount > 999:
    print("Delivery is free.")
else:
    print("Delivery costs Rs 49.")

# Step 3: elif means "otherwise, if" - use it for more than two paths.
# Python takes the first path that is true and skips the rest.
status = "Shipped"
if status == "Delivered":
    print("Your order has arrived.")
elif status == "Shipped":
    print("Your order is on the way.")
elif status == "Cancelled":
    print("Your order was cancelled.")
else:
    print("We are checking your order.")

# Step 4: join two questions with "and" / "or"
days_since_delivery = 5
is_opened = False
if days_since_delivery <= 7 and not is_opened:
    print("You can return it.")
else:
    print("Sorry, you can't return it.")

city = "Pune"
if city == "Pune" or city == "Mumbai":
    print("It usually arrives in 2 days.")

# Step 5: an "if" inside an "if"
is_member = True
if amount < 999:
    if is_member:
        print("Small order, but members get free delivery.")
    else:
        print("Small order: add Rs 49.")
