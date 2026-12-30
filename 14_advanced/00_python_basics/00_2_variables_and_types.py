# A variable is a name for a value, like a label on a box.
# You put a value in once, then use the name as often as you like.

# Step 1: make four variables, one for each common kind of value
customer = "Asha Rao"      # text (always in quotes)
quantity = 2               # a whole number
price = 799.50             # a number with a decimal point
is_delivered = True        # yes or no: True or False, with a capital letter

print("Customer :", customer)
print("Quantity :", quantity)
print("Price    :", price)
print("Delivered:", is_delivered)

# Step 2: use the names in a calculation
total = quantity * price
print("Total    :", total)

# Step 3: a variable can change. The new value replaces the old one.
quantity = 3
print("New quantity:", quantity)

# The total does NOT change by itself. We have to work it out again.
print("Old total:", total)
total = quantity * price
print("New total:", total)

# Step 4: ask Python what kind of value a variable holds
print()
print(type(customer))       # str   = text
print(type(quantity))       # int   = whole number
print(type(price))          # float = number with a decimal point
print(type(is_delivered))   # bool  = True or False
