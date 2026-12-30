# input() asks a question and waits for the person to type an answer.

# Step 1: ask for a name
name = input("What is your name? ")
print(f"Hello, {name}!")

# Step 2: input() ALWAYS gives back text, even when the person types a number
answer = input("How many mice do you want? ")
print("Text times 2  :", answer * 2)      # "3" becomes "33" - not what we want!

# Step 3: turn the text into a whole number with int()
quantity = int(answer)
print("Number times 2:", quantity * 2)    # 3 becomes 6

# Step 4: now the maths works
print(f"{name}, your total is Rs {quantity * 799}.")

# The other direction: str() turns a number into text
order_id = 102
print("Order number " + str(order_id))

# float() is for numbers with a decimal point
print(float("799.50") + 1)
