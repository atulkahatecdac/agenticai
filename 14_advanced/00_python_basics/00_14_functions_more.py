# Three handy extras for functions.

# Step 1: a value to use when nobody gives one
def days_left_to_return(days_since_delivery, allowed_days=7):
    return allowed_days - days_since_delivery

print("Mouse   :", days_left_to_return(5))        # uses 7
print("Keyboard:", days_left_to_return(5, 10))    # uses 10

# Step 2: name the values, so the line is easier to read
print("Keyboard:", days_left_to_return(days_since_delivery=5, allowed_days=10))

# Step 3: what happens inside a function stays inside
def work_out_total():
    total = 500              # this "total" lives only inside the function
    print("Inside :", total)

total = 100                  # this is a different "total"
work_out_total()
print("Outside:", total)     # still 100

# Step 4: give back two answers at once
def smallest_and_biggest(prices):
    return min(prices), max(prices)

low, high = smallest_and_biggest([799, 65000, 2499])
print("From", low, "to", high)

# Step 5: sort orders by amount. sorted() needs to know WHAT to sort by.
orders = [("Laptop", 65000), ("Mouse", 799), ("Mobile", 24999)]

def get_amount(order):
    return order[1]

print(sorted(orders, key=get_amount))

# lambda is a short way to write such a tiny function, right where you need it
print(sorted(orders, key=lambda order: order[1]))
