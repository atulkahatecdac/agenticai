# Three things you will see all through this course. Here is what they mean.

# 1. Type hints: a note that says what kind of value goes in and what comes out.
#    Here: product is text (str), quantity is a whole number (int), the answer is a whole number.
def get_total(product: str, quantity: int) -> int:
    prices = {"Mouse": 799, "Keyboard": 2499}
    return prices[product] * quantity

print(get_total("Mouse", 2))

# They are notes for people and tools. Python itself doesn't check them.


# 2. A docstring: text in three quotes, right under "def", that says what the function does.
#    Later an AI model will read this text to decide when to use your function!
def get_return_days(product: str) -> int:
    """Tell how many days a customer has to return a product."""
    if product == "Keyboard":
        return 10
    return 7

print(get_return_days("Keyboard"))
print(get_return_days.__doc__)


# 3. A decorator: a line with @ above a function. It wraps something extra around the function.
#    This one prints a line before and after the real work.
def announce(function):
    def wrapped(order_id):
        print("Starting ...")
        answer = function(order_id)
        print("Finished.")
        return answer
    return wrapped

@announce
def find_order(order_id):
    return f"Order {order_id} is on the way."

print(find_order(102))

# You will rarely write a decorator yourself, but you will use them a lot:
#   @tool               makes your function a tool for an AI agent   (module 06)
#   @app.get("/chat")   makes your function answer a web address     (module 02)
