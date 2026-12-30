# A "while" loop repeats for as long as something is true.
# Use it when you don't know in advance how many times to repeat.

# Step 1: count down
seconds = 3
while seconds > 0:
    print(seconds)
    seconds = seconds - 1       # without this line the loop would never end!
print("Go!")

# Step 2: sell from stock until nothing is left
stock = 10
day = 0
while stock > 0:
    day = day + 1
    stock = stock - 4
    if stock < 0:
        stock = 0
    print(f"Day {day}: {stock} left")

# Step 3: try again, but not for ever.
# An AI agent works like this too: it keeps going until it is done, with a limit on the steps.
replies = ["busy", "busy", "ok", "ok"]     # pretend answers from a payment service
max_tries = 5
tries = 0
while tries < max_tries:
    reply = replies[tries]
    tries = tries + 1
    print(f"Try {tries}: {reply}")
    if reply == "ok":
        print("Payment went through.")
        break
