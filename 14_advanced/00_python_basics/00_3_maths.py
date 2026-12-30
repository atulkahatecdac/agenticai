# Python as a calculator.

# Step 1: the four signs you know from school
print("Add     :", 799 + 49)
print("Subtract:", 1000 - 799)
print("Multiply:", 3 * 799)
print("Divide  :", 100 / 4)        # / always gives a decimal: 25.0, not 25

# Step 2: whole boxes and what is left over
# We have 17 keyboards. One box holds 5.
print("Full boxes:", 17 // 5)      # // = how many whole times it fits
print("Left over :", 17 % 5)       # %  = what remains

# Step 3: brackets first, as in school
print("Without brackets:", 799 + 49 * 2)
print("With brackets   :", (799 + 49) * 2)

# Step 4: a real bill - 2 mice with a 10% discount
price = 799
quantity = 2
subtotal = price * quantity
discount = subtotal * 10 / 100
to_pay = subtotal - discount
print("Subtotal:", subtotal)
print("Discount:", discount)
print("To pay  :", to_pay)

# Step 5: round to 2 decimal places
print("Rounded :", round(to_pay, 2))
print("Rounded :", round(10 / 3, 2))

# Step 6: a shortcut for "add to what is already there"
stock = 10
stock += 5        # the same as: stock = stock + 5
stock -= 2        # the same as: stock = stock - 2
print("Stock   :", stock)
