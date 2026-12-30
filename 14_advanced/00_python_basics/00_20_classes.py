# A class is a plan for making things of the same kind, like a cookie cutter.
# The things you make with it are called objects.
# An object keeps its data and the jobs it can do together in one place.

# Step 1: the plan. __init__ runs by itself each time we make a new order.
# "self" means "this order - the one we are talking about".
class Order:
    def __init__(self, order_id, product, amount):
        self.order_id = order_id
        self.product = product
        self.amount = amount
        self.status = "Placed"          # every new order starts like this

    def ship(self):
        self.status = "Shipped"

    def show(self):
        print(f"Order {self.order_id}: {self.product}, Rs {self.amount}, {self.status}")

# Step 2: make two orders from the same plan
mouse_order = Order(102, "Mouse", 799)
laptop_order = Order(101, "Laptop", 65000)
mouse_order.show()
laptop_order.show()

# Step 3: change one. The other stays as it was.
mouse_order.ship()
mouse_order.show()
laptop_order.show()

# Step 4: read one value from an object
print(mouse_order.product)

# Step 5: keep objects in a list, like any other value
total = 0
for order in [mouse_order, laptop_order]:
    total = total + order.amount
print("Total: Rs", total)

# You have used objects already: "hello".upper() asks a text object to do a job.
print("hello".upper())
