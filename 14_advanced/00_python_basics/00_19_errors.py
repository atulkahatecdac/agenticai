# Things go wrong: a person types "two" instead of 2, or a file is missing.
# try / except lets the program deal with it instead of stopping.

# Step 1: without try, this line would stop the whole program:
#     int("two")
#     ValueError: invalid literal for int() with base 10: 'two'

# Step 2: with try, we choose what happens
try:
    quantity = int("two")
    print("This line is skipped.")
except ValueError:
    print("Please type a number, like 2.")
print("The program is still running.")

# Step 3: different problems, different answers
prices = {"Mouse": 799, "Keyboard": 2499}

def get_total(product, quantity_text):
    try:
        return prices[product] * int(quantity_text)
    except KeyError:
        return f"Sorry, we don't sell '{product}'."
    except ValueError:
        return f"'{quantity_text}' is not a number."

print(get_total("Mouse", "2"))
print(get_total("Printer", "2"))
print(get_total("Mouse", "many"))

# Step 4: see what Python says about the problem
try:
    print(100 / 0)
except ZeroDivisionError as error:
    print("Python says:", error)

# Step 5: "else" runs when all went well, "finally" runs every time
for text in ["5", "five"]:
    try:
        number = int(text)
    except ValueError:
        print(text, "-> not a number")
    else:
        print(text, "-> good, that is", number)
    finally:
        print("   checked", text)

# Step 6: raise your own error when a value makes no sense
def order_items(quantity):
    if quantity <= 0:
        raise ValueError("Quantity must be 1 or more.")
    return f"Ordered {quantity}."

for quantity in [3, -1]:
    try:
        print(order_items(quantity))
    except ValueError as error:
        print("Refused:", error)
