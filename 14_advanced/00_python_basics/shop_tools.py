# Our own module: a file of useful functions.
# 00_15_modules.py brings it in with "import shop_tools". You don't run this file yourself.

FREE_DELIVERY_ABOVE = 999
DELIVERY_FEE = 49


def add_delivery(amount):
    if amount > FREE_DELIVERY_ABOVE:
        return amount
    return amount + DELIVERY_FEE


def rupees(amount):
    return f"Rs {amount:,}"
