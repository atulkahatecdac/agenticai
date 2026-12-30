# One class can build on another. It gets everything the first one has,
# and you write only what is new or different.

# Step 1: the general class
class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def return_days(self):
        return 7

    def show(self):
        print(f"{self.name}: Rs {self.price}, return within {self.return_days()} days")

# Step 2: a keyboard IS a product. Only the number of return days is different.
class Keyboard(Product):
    def return_days(self):
        return 10

# Step 3: a gift card is a product with one extra piece of data.
# super().__init__ lets Product do its part first.
class GiftCard(Product):
    def __init__(self, price, for_whom):
        super().__init__("Gift card", price)
        self.for_whom = for_whom

    def return_days(self):
        return 0

    def show(self):
        print(f"{self.name} for {self.for_whom}: Rs {self.price}, can't be returned")

# Step 4: the same call, show(), and each object answers in its own way
products = [Product("Mouse", 799), Keyboard("Keyboard", 2499), GiftCard(500, "Neha")]
for product in products:
    product.show()

# Later in the course you will write lines like "class State(TypedDict):".
# It is the same idea: your class builds on one that somebody else wrote.
