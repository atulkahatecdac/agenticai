# A module is a Python file that somebody already wrote. "import" lets you use what is in it.

# Step 1: bring in modules that come with Python
import math
import random
from datetime import date, timedelta    # take just two things out of the datetime module

# Step 2: bring in our own module - the file shop_tools.py in this folder
import shop_tools

# Step 3: use the maths module. One box holds 5 keyboards; how many boxes for 17?
print("Boxes needed:", math.ceil(17 / 5))         # ceil = round up

# Step 4: work with dates
delivered_on = date(2026, 11, 20)
last_day = delivered_on + timedelta(days=7)
print("Delivered on      :", delivered_on)
print("Last day to return:", last_day)
print("Days in between   :", (last_day - delivered_on).days)

# Step 5: pick a winner. Your winner may be a different one each time.
print("Today's winner:", random.choice(["Asha", "Rahul", "Neha"]))

# Step 6: use our own module
to_pay = shop_tools.add_delivery(799)
print("To pay:", shop_tools.rupees(to_pay))
print("Laptop:", shop_tools.rupees(65000))

# Other people's modules (like langchain or openai) must be installed first:
#     pip install langchain
# After that you import them in exactly the same way.
