# A function is a small job with a name. You write it once and use it many times.

# Step 1: the simplest function. "def" only teaches Python the job - nothing runs yet.
def say_welcome():
    print("Welcome to our shop!")

# Now use it ("call" it), twice
say_welcome()
say_welcome()

# Step 2: give the function something to work with
def greet(name):
    print(f"Hello, {name}!")

greet("Asha")
greet("Rahul")

# Step 3: get an answer back with "return"
def add_delivery(amount):
    if amount > 999:
        return amount            # free delivery
    return amount + 49

print(add_delivery(799))
print(add_delivery(2499))

# The answer can be kept in a variable and used again
to_pay = add_delivery(799)
print("Two orders like this:", to_pay * 2)

# Step 4: print is not the same as return.
# print shows a value on the screen. return hands it back so the program can use it.
def only_prints(amount):
    print("Inside the function:", amount + 49)

result = only_prints(799)
print("What came back:", result)      # None = nothing came back

# Step 5: functions can use other functions
def make_bill(name, amount):
    return f"{name}, please pay Rs {add_delivery(amount)}."

print(make_bill("Asha", 799))
print(make_bill("Neha", 2499))
