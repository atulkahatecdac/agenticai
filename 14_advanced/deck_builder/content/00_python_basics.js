// Module 00 – Python basics, for people who have never programmed. Plain words, one idea per slide.
// Code and output are copied from the scripts in 00_python_basics/ (some slides show only a few of the steps).
const D = "00_python_basics/";

// A lesson: plain words on the left; the code and what it prints on the right (or the output on the left).
const lesson = ({ file, code, out, outLeft, size = 11, outSize = 10.5, left = [], note, ...s }) => {
  const printed = out ? [{ type: "text", text: "**It prints**", size: 12.5 }, { type: "trace", trace: out, size: outSize, gapBefore: 0.05 }] : [];
  return {
    kind: "explainer", demo: D + file, split: [1, 1.2], exampleTitle: null, ...s,
    left: [...left, ...(outLeft ? printed : []), ...(note ? [{ type: "text", size: 11.5, text: note }] : [])],
    right: [{ type: "code", caption: s.caption || "The code", code, size }, ...(outLeft ? [] : printed)],
  };
};
const big = (text) => ({ type: "text", size: 15, text });
const point = (text) => ({ type: "callout", style: "note", size: 14, text: "**" + text + "**" });

module.exports = {
  section: "Module 00 – Python Basics",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 00",
      title: "Python Basics – Start Here",
      subtitle: "Never programmed before? This module is for you. If you know Python, go to Module 01.",
      goals: [
        { icon: "FaPlay", title: "Write and run small programs", text: "names, maths, text, questions" },
        { icon: "FaCodeBranch", title: "Decide and repeat", text: "if this, do that; do it for every item" },
        { icon: "FaBoxOpen", title: "Keep data tidy", text: "lists, dictionaries, files, a small database" },
        { icon: "FaPuzzlePiece", title: "Build with small pieces", text: "functions, modules, classes – and a mini shop helper" },
      ],
      agenda: [
        "Your first program",
        "Names for values, maths and text",
        "Decisions and loops",
        "Lists and dictionaries",
        "Functions and modules",
        "Files: text, CSV and JSON",
        "When things go wrong",
        "Classes",
        "A small database, tables and a chart",
        "A mini shop helper – without AI",
      ],
    },
    {
      title: "What Is a Program?",
      demo: "Concept",
      blocks: [
        big("A program is a list of instructions, like a recipe. The computer follows them **one by one, from top to bottom**."),
        { type: "diagram", h: 1.75, boxes: [
          { x: 0, y: 0, w: 4.2, h: 1.75, color: "orange", icon: "FaMugHot", title: "A recipe for tea", text: "1. Boil one cup of water.\n2. Add the tea leaves.\n3. Wait three minutes.\n4. Pour it into a cup.", size: 13 },
          { x: 4.8, y: 0, w: 4.2, h: 1.75, color: "blue", icon: "FaPython", title: "A recipe for a bill", code: "price = 799\ndelivery = 49\ntotal = price + delivery\nprint(total)", size: 13 },
        ] },
        { type: "text", size: 13.5, text: "Python is a language for writing such instructions. It reads almost like English, and most AI tools are made for it." },
        point("The computer does exactly what you write – not what you meant."),
      ],
    },
    {
      title: "Get Ready in Three Steps",
      demo: D + "00_1_first_program.py",
      blocks: [
        big("You need two free programs: **Python**, and **VS Code** to write in."),
        { type: "diagram", h: 2.2, boxes: [
          { x: 0, y: 0, w: 2.8, h: 2.2, color: "blue", n: 1, title: "Install", text: "Get Python 3.12 from python.org. On Windows, tick **Add python.exe to PATH**.\nGet VS Code from code.visualstudio.com.", size: 12.5 },
          { x: 3.1, y: 0, w: 2.8, h: 2.2, color: "purple", n: 2, title: "Open", text: "In VS Code: **File → Open Folder**, choose 00_python_basics.\nThen **Terminal → New Terminal**. You type commands there.", size: 12.5 },
          { x: 6.2, y: 0, w: 2.8, h: 2.2, color: "green", n: 3, title: "Run", text: "Type this and press Enter:\n\n**python 00_1_first_program.py**\n\nOn a Mac, type python3.", size: 12.5 },
        ], arrows: [{ from: [2.83, 1.1], to: [3.07, 1.1] }, { from: [5.93, 1.1], to: [6.17, 1.1] }] },
        point("Module 01 shows the full setup for the course. This is enough for now."),
      ],
    },
    lesson({
      title: "Your First Program",
      file: "00_1_first_program.py",
      what: "print() shows something on the screen. It is the first thing every programmer learns.",
      whyTitle: "Good to know",
      why: ["Text goes inside quotes.", "Numbers don't need quotes.", "A line starting with # is a note for people. Python skips it."],
      code:
`print("Hello!")
print("Welcome to our online shop.")

# Python can do the maths first
print(799 + 49)

print("Mouse", 799, "rupees")`,
      out:
`Hello!
Welcome to our online shop.
848
Mouse 799 rupees`,
      takeaway: "print() shows it on the screen.",
    }),
    {
      title: "A Variable Is a Label on a Box",
      demo: D + "00_2_variables_and_types.py",
      blocks: [
        big("Put a value in a box, stick a name on it, and use the **name** from then on."),
        { type: "diagram", h: 1.2, boxes: [
          { x: 0, y: 0, w: 2.1, h: 1.2, color: "blue", title: "customer", text: "\"Asha Rao\"", size: 15, align: "center" },
          { x: 2.3, y: 0, w: 2.1, h: 1.2, color: "green", title: "quantity", text: "2", size: 15, align: "center" },
          { x: 4.6, y: 0, w: 2.1, h: 1.2, color: "orange", title: "price", text: "799.50", size: 15, align: "center" },
          { x: 6.9, y: 0, w: 2.1, h: 1.2, color: "purple", title: "is_delivered", text: "True", size: 15, align: "center" },
        ] },
        { type: "cols", gap: 0.4, cols: [
          [{ type: "code", size: 12, code: `customer = "Asha Rao"\nquantity = 2\nprice = 799.50\nis_delivered = True` }],
          [{ type: "text", size: 13.5, text: "**=** means \"put this value in this box\".\nNames have no spaces: use _ instead.\nPick names that say what is inside: price, not p." }],
        ] },
        point("Name on the left, value on the right."),
      ],
    },
    {
      kind: "explainer",
      title: "Four Kinds of Values",
      demo: D + "00_2_variables_and_types.py",
      split: [1, 1.45],
      what: "Python treats text and numbers differently. So it helps to know which kind you have.",
      whyTitle: "Why it matters",
      why: ["2 + 2 is 4.", "\"2\" + \"2\" is \"22\" – two pieces of text joined together.", "type(price) tells you the kind."],
      exampleTitle: "The four you will use every day",
      right: [{ type: "table", size: 12.5, widths: [1.5, 1.0, 1.7], head: ["Kind", "Python says", "Examples"], rows: [
        ["Text", "str", "\"Mouse\", \"102\""],
        ["Whole number", "int", "2, 799, -5"],
        ["Decimal number", "float", "799.50, 0.1"],
        ["Yes or no", "bool", "True, False"],
      ] }],
      terms: "**str** is short for string (of letters), **int** for integer, **bool** for Boolean. You will meet these short names all the time.",
      takeaway: "Quotes make it text – even around a number.",
    },
    lesson({
      title: "Changing a Variable",
      file: "00_2_variables_and_types.py",
      what: "Put a new value in the box and the old one is gone. Other boxes don't change by themselves.",
      whyTitle: "Follow it line by line",
      why: ["total is worked out once: 1599.0.", "quantity becomes 3 …", "… but total stays the same until we work it out again."],
      code:
`quantity = 2
price = 799.50
total = quantity * price

quantity = 3
print("Old total:", total)

total = quantity * price
print("New total:", total)`,
      out: `Old total: 1599.0\nNew total: 2398.5`,
      takeaway: "Python doesn't go back. It only moves forward.",
    }),
    {
      kind: "explainer",
      title: "Python as a Calculator",
      demo: D + "00_3_maths.py",
      split: [1, 1.2],
      what: "The signs are the ones from school, plus two for sharing things into boxes.",
      left: [{ type: "table", size: 12, widths: [0.6, 1.5, 1.6], head: ["Sign", "Meaning", "Example"], rows: [
        ["+  -", "add, subtract", "799 + 49 → 848"],
        ["*", "multiply", "3 * 799 → 2397"],
        ["/", "divide", "100 / 4 → 25.0"],
        ["//", "whole boxes", "17 // 5 → 3"],
        ["%", "left over", "17 % 5 → 2"],
      ] }],
      exampleTitle: null,
      right: [
        { type: "code", caption: "A real bill: 2 mice, 10% off", size: 11, code:
`price = 799
quantity = 2
subtotal = price * quantity
discount = subtotal * 10 / 100
to_pay = subtotal - discount
print("Subtotal:", subtotal)
print("Discount:", discount)
print("To pay  :", to_pay)` },
        { type: "text", text: "**It prints**", size: 12.5 },
        { type: "trace", size: 10.5, gapBefore: 0.05, trace: `Subtotal: 1598\nDiscount: 159.8\nTo pay  : 1438.2` },
      ],
      takeaway: "Small steps with clear names beat one long sum.",
    },
    lesson({
      title: "Values Inside a Sentence",
      file: "00_4_text.py",
      what: "Write f before the quotes. Then anything in curly brackets { } is replaced by its value.",
      whyTitle: "Why you will love it",
      why: ["Every message to a customer is made this way.", "So is every message we send to an AI model."],
      code:
`first_name = "Asha"
product = "Mouse"
price = 799

print(f"{first_name} bought a {product} for Rs {price}.")
print(f"Two of them cost Rs {price * 2}.")
print(f"A laptop costs Rs {65000:,}.")`,
      out: `Asha bought a Mouse for Rs 799.\nTwo of them cost Rs 1598.\nA laptop costs Rs 65,000.`,
      split: [1, 1.5],
      note: "This is called an **f-string**. Inside the brackets, **:,** adds commas and **:.2f** shows 2 decimals.",
      takeaway: "f\"Hello {name}\" – a sentence with blanks.",
    }),
    {
      kind: "explainer",
      title: "Tidying Up Text",
      demo: D + "00_4_text.py",
      split: [1, 1.6],
      what: "People type in all sorts of ways. We clean the text first, then look for words in it.",
      whyTitle: "Watch out",
      why: ["\"MOUSE\" and \"mouse\" are different to Python.", "So make everything small letters before you look for a word."],
      exampleTitle: "message = \"   Where is my MOUSE?   \"",
      right: [{ type: "table", size: 11.5, widths: [2.3, 2.6], head: ["Code", "Gives"], firstBold: false, rows: [
        ["clean = message.strip()", "Where is my MOUSE?"],
        ["clean.lower()", "where is my mouse?"],
        ["clean.replace(\"MOUSE\", \"keyboard\")", "Where is my keyboard?"],
        ["\"mouse\" in clean", "False"],
        ["\"mouse\" in clean.lower()", "True"],
        ["len(clean)", "18"],
        ["clean.split()", "['Where', 'is', 'my', 'MOUSE?']"],
      ] }],
      takeaway: "strip, then lower, then look.",
    },
    lesson({
      title: "Asking the User a Question",
      file: "00_5_ask_the_user.py",
      what: "input() shows a question and waits. Whatever the person types comes back as text – even a number.",
      whyTitle: "The most common beginner surprise",
      why: ["The person types 3.", "Python gets \"3\", which is text.", "int() turns it into a real number."],
      code:
`answer = input("How many mice do you want? ")
print("Text times 2  :", answer * 2)

quantity = int(answer)
print("Number times 2:", quantity * 2)`,
      out: `How many mice do you want? 3\nText times 2  : 33\nNumber times 2: 6`,
      split: [1, 1.35],
      terms: "**int()** → whole number.  **float()** → decimal number.  **str()** → text.",
      takeaway: "input() always gives text. Use int() before maths.",
    }),
    lesson({
      title: "True or False?",
      file: "00_6_decisions.py",
      what: "Before Python can decide anything, it asks a yes-or-no question. The answer is True or False.",
      left: [{ type: "table", size: 12, widths: [0.6, 2.2], head: ["Sign", "Asks"], rows: [
        [">   <", "bigger than? smaller than?"],
        [">=  <=", "at least? at most?"],
        ["==", "the same?"],
        ["!=", "different?"],
      ] }],
      code:
`amount = 799

print("More than 999?", amount > 999)
print("Less than 999?", amount < 999)
print("Exactly 799?  ", amount == 799)
print("Not 799?      ", amount != 799)`,
      out: `More than 999? False\nLess than 999? True\nExactly 799?   True\nNot 799?       False`,
      takeaway: "One = puts a value in. Two == ask a question.",
    }),
    {
      title: "If This, Do That",
      demo: D + "00_6_decisions.py",
      blocks: [
        big("Our shop's rule: delivery is free above Rs 999. Otherwise it costs Rs 49."),
        { type: "diagram", h: 2.1, boxes: [
          { x: 0, y: 0.65, w: 2.3, h: 0.8, color: "blue", title: "amount > 999 ?", align: "center", titleSize: 14 },
          { x: 3.2, y: 0.05, w: 1.95, h: 0.75, color: "green", title: "Free delivery", align: "center" },
          { x: 3.2, y: 1.32, w: 1.95, h: 0.75, color: "orange", title: "Add Rs 49", align: "center" },
          { x: 5.5, y: 0, w: 3.5, h: 2.1, color: "navy", code: "if amount > 999:\n    print(\"Delivery is free.\")\nelse:\n    print(\"Delivery costs Rs 49.\")", size: 11 },
        ], arrows: [
          { from: [2.35, 0.9], to: [3.15, 0.5], color: "green" }, { from: [2.35, 1.2], to: [3.15, 1.7], color: "orange" },
        ] },
        { type: "text", size: 13.5, text: "Mind two small things: the **:** at the end of the line, and the **4 spaces** in front of the lines that belong to it." },
        point("Only one of the two paths runs – never both."),
      ],
    },
    lesson({
      title: "More Than Two Paths",
      file: "00_6_decisions.py",
      what: "elif means \"otherwise, if\". Python checks from the top, takes the first path that is true, and skips the rest.",
      whyTitle: "Joining questions",
      why: ["**and** – both must be true.", "**or** – one is enough.", "**not** – turns True into False."],
      code:
`status = "Shipped"
if status == "Delivered":
    print("Your order has arrived.")
elif status == "Shipped":
    print("Your order is on the way.")
else:
    print("We are checking your order.")

city = "Pune"
if city == "Pune" or city == "Mumbai":
    print("It usually arrives in 2 days.")`,
      out: `Your order is on the way.\nIt usually arrives in 2 days.`,
      size: 10.5,
      outLeft: true, split: [1, 1.3],
      takeaway: "if … elif … else: the first true one wins.",
    }),
    lesson({
      title: "Do It for Every Item",
      file: "00_7_for_loops.py",
      what: "A for loop takes the items of a list one by one and does the same thing with each.",
      flow: [
        { icon: "FaListUl", label: "Take the next item" },
        { icon: "FaGear", label: "Do the work" },
        { icon: "FaRotate", label: "Again" },
      ],
      whyTitle: "Good to know",
      why: ["Lines moved to the right are repeated.", "print(\"Done.\") isn't, so it runs once.", "3 customers or 3 million: same code."],
      code:
`customers = ["Asha", "Rahul", "Neha"]

for customer in customers:
    print(f"Hello, {customer}!")

print("Done.")`,
      out: `Hello, Asha!\nHello, Rahul!\nHello, Neha!\nDone.`,
      takeaway: "Write it once; Python repeats it.",
    }),
    lesson({
      title: "Adding Up in a Loop",
      file: "00_7_for_loops.py",
      what: "Start with an empty total. Each time round, add one price to it.",
      left: [{ type: "table", size: 12, widths: [0.8, 1, 1.2], head: ["Round", "price", "total after"], rows: [
        ["start", "–", "0"], ["1", "799", "799"], ["2", "2499", "3298"], ["3", "24999", "28297"],
      ] }],
      code:
`prices = [799, 2499, 24999]
total = 0

for price in prices:
    total = total + price
    print(f"Added {price}, total is now {total}")`,
      out: `Added 799, total is now 799\nAdded 2499, total is now 3298\nAdded 24999, total is now 28297`,
      split: [1, 1.35],
      takeaway: "Lost in a loop? Write the rounds down in a small table.",
    }),
    lesson({
      title: "Counting, Skipping and Stopping",
      file: "00_7_for_loops.py",
      what: "range() counts for you. continue skips one item. break leaves the loop.",
      whyTitle: "Watch out",
      why: ["range(1, 4) gives 1, 2, 3 – not 4.", "Neha gets no email: break came first."],
      code:
`for number in range(1, 4):
    print("Try number", number)

for customer in ["Asha", "", "Rahul", "STOP", "Neha"]:
    if customer == "":
        continue
    if customer == "STOP":
        break
    print("Sending an email to", customer)`,
      out: `Try number 1\nTry number 2\nTry number 3\nSending an email to Asha\nSending an email to Rahul`,
      outSize: 10, size: 10.5, outLeft: true, split: [1, 1.5],
      takeaway: "continue = next one, please. break = stop here.",
    }),
    lesson({
      title: "Keep Going Until It Works",
      file: "00_8_while_loops.py",
      what: "A while loop repeats as long as something is true. Use it when you can't tell how many rounds you need.",
      whyTitle: "Always set a limit",
      why: ["Loop won't end? Press **Ctrl + C**.", "AI agents loop like this too."],
      code:
`replies = ["busy", "busy", "ok", "ok"]
max_tries = 5
tries = 0

while tries < max_tries:
    reply = replies[tries]
    tries = tries + 1
    print(f"Try {tries}: {reply}")
    if reply == "ok":
        print("Payment went through.")
        break`,
      size: 10.5, outSize: 10, outLeft: true,
      out: `Try 1: busy\nTry 2: busy\nTry 3: ok\nPayment went through.`,
      takeaway: "for: a known list. while: until it is done.",
    }),
    {
      title: "A List: Many Values in Order",
      demo: D + "00_9_lists.py",
      blocks: [
        big("A list is written in square brackets. Each item has a position, and Python **counts from 0**."),
        { type: "diagram", h: 1.05, boxes: [
          { x: 0, y: 0, w: 2.8, h: 1.05, color: "blue", title: "position 0", text: "\"Mouse\"", size: 15 },
          { x: 3.1, y: 0, w: 2.8, h: 1.05, color: "green", title: "position 1", text: "\"Keyboard\"", size: 15 },
          { x: 6.2, y: 0, w: 2.8, h: 1.05, color: "orange", title: "position 2, or -1 (the last)", text: "\"Laptop\"", size: 15 },
        ] },
        { type: "cols", gap: 0.4, ratio: [1.35, 1], cols: [
          [{ type: "code", size: 11.5, code: `basket = ["Mouse", "Keyboard", "Laptop"]\nprint("First :", basket[0])\nprint("Second:", basket[1])\nprint("Last  :", basket[-1])` }],
          [{ type: "trace", size: 11.5, trace: `First : Mouse\nSecond: Keyboard\nLast  : Laptop` }],
        ] },
        point("The first item is number 0. Everybody forgets this once."),
      ],
    },
    {
      kind: "explainer",
      title: "Working with a List",
      demo: D + "00_9_lists.py",
      split: [1, 1.9],
      what: "Lists can grow, shrink and be put in order.",
      whyTitle: "Good to know",
      why: ["prices[0:2] takes positions 0 and 1. The 2 is not included.", "A dot means \"do this job with that list\"."],
      exampleTitle: "prices = [799, 2499, 24999, 65000]",
      right: [{ type: "table", size: 11.5, widths: [1.9, 1.5, 2.1], head: ["Code", "What it does", "Result"], firstBold: false, rows: [
        ["basket.append(\"Mobile\")", "add to the end", "Mouse, Keyboard, Laptop, Mobile"],
        ["basket.remove(\"Laptop\")", "take one out", "Mouse, Keyboard, Mobile"],
        ["prices[0:2]", "take a part", "[799, 2499]"],
        ["sum(prices)", "add them all", "93297"],
        ["min(prices), max(prices)", "smallest, biggest", "799, 65000"],
        ["len(prices)", "how many?", "4"],
        ["\"Keyboard\" in basket", "is it there?", "True"],
      ] }],
      takeaway: "append, remove, sum, len: these four do most of the work.",
    },
    lesson({
      title: "A Dictionary: Values with Names",
      file: "00_10_dictionaries.py",
      what: "Think of a form that has been filled in. Each value has a name in front of it, and you look it up by that name.",
      left: [{ type: "table", size: 12, widths: [1, 1.4], head: ["Name", "Value"], rows: [
        ["id", "102"], ["customer", "Asha Rao"], ["product", "Mouse"], ["amount", "799"],
      ] }],
      code:
`order = {
    "id": 102,
    "customer": "Asha Rao",
    "product": "Mouse",
    "amount": 799,
}
print(order["product"])

print(order.get("phone", "no phone number"))`,
      out: `Mouse\nno phone number`,
      size: 10.5, split: [1, 1.35],
      note: "**order[\"status\"] = \"Shipped\"** adds a new pair, or changes the old one.",
      takeaway: "List: look up by position. Dictionary: look up by name.",
    }),
    lesson({
      title: "Two Uses for a Dictionary",
      file: "00_10_dictionaries.py",
      what: "A price list, and a counter. You will write both again and again.",
      whyTitle: "How the counter works",
      why: ["counts.get(product, 0) means: the count so far, or 0 if it is new.", "Then we add 1 and store it."],
      code:
`prices = {"Mouse": 799, "Keyboard": 2499, "Laptop": 65000}
total = 0
for product in ["Mouse", "Laptop"]:
    total = total + prices[product]
print("Total: Rs", total)

counts = {}                # an empty dictionary
for product in ["Mouse", "Laptop", "Mouse", "Mouse"]:
    counts[product] = counts.get(product, 0) + 1
print(counts)`,
      out: `Total: Rs 65799\n{'Mouse': 3, 'Laptop': 1}`,
      size: 10.5, outLeft: true, split: [1, 1.6],
      takeaway: "Need to look something up? Use a dictionary.",
    }),
    lesson({
      title: "A List of Dictionaries",
      file: "00_11_list_of_dictionaries.py",
      what: "Many orders, each one a filled-in form. Most real data comes in this shape.",
      whyTitle: "Read it in two steps",
      why: ["orders[1] – the second order.", "orders[1][\"product\"] – its product.", "An AI chat is stored like this too: a list of messages."],
      code:
`orders = [
    {"id": 101, "customer": "Asha Rao", "amount": 65000},
    {"id": 102, "customer": "Asha Rao", "amount": 799},
    {"id": 103, "customer": "Rahul Sharma", "amount": 24999},
]

total = 0
for order in orders:
    if order["customer"] == "Asha Rao":
        total = total + order["amount"]
print("Asha spent Rs", total)`,
      out: `Asha spent Rs 65799`,
      size: 10.5, outLeft: true, split: [1, 1.6],
      terms: "The script's orders also have a product; we left it out here to save space.",
      takeaway: "First pick the order, then the value inside it.",
    }),
    lesson({
      title: "A New List from an Old One",
      file: "00_11_list_of_dictionaries.py",
      what: "The long way and the short way do the same thing. Use the one you can read.",
      whyTitle: "Read the short way aloud",
      why: ["\"Give me the product, for every order in orders.\"", "Add an if to keep only some of them."],
      code:
`# the long way
products = []
for order in orders:
    products.append(order["product"])

# the short way
products = [order["product"] for order in orders]
print(products)

# only the big orders
big_orders = [order["id"] for order in orders
              if order["amount"] > 10000]
print("Big orders:", big_orders)`,
      out: `['Laptop', 'Mouse', 'Mobile']\nBig orders: [101, 103]`,
      size: 10.5, outLeft: true, split: [1, 1.5],
      terms: "The short way is called a **list comprehension**.",
      takeaway: "Start with the long way. The short way comes with practice.",
    }),
    {
      kind: "explainer",
      title: "Which Container Do I Need?",
      demo: D + "00_12_tuples_and_sets.py",
      split: [1, 2.1],
      what: "Two more: a tuple can't be changed, and a set has no repeats.",
      whyTitle: "Not sure?",
      why: ["Start with a list.", "Do the values have names? Use a dictionary."],
      exampleTitle: "Four ways to keep values together",
      right: [
        { type: "table", size: 11.5, widths: [0.95, 1.75, 2.5], head: ["Name", "Use it when", "Example"], rows: [
          ["List", "order matters, it may change", "[\"Mouse\", \"Laptop\"]"],
          ["Dictionary", "each value has a name", "{\"id\": 102, \"product\": \"Mouse\"}"],
          ["Tuple", "it must not change", "(102, \"Mouse\", 799)"],
          ["Set", "you want no repeats", "{\"Pune\", \"Delhi\"}"],
        ] },
        { type: "code", size: 10.5, code: `visitors = ["Asha", "Rahul", "Asha", "Neha", "Rahul"]\nprint("Different people:", len(set(visitors)))   # 3` },
      ],
      takeaway: "List and dictionary: 9 times out of 10.",
    },
    {
      title: "A Function Is a Small Machine",
      demo: D + "00_13_functions.py",
      blocks: [
        big("Something goes in, the machine does its job, an answer comes out. Build it once, use it as often as you like."),
        { type: "diagram", h: 1.0, boxes: [
          { x: 0, y: 0.1, w: 1.9, h: 0.8, color: "blue", title: "799", align: "center", titleSize: 18 },
          { x: 2.9, y: 0, w: 3.2, h: 1.0, color: "purple", icon: "FaGears", title: "add_delivery", text: "above 999: free, else + 49" },
          { x: 7.1, y: 0.1, w: 1.9, h: 0.8, color: "green", title: "848", align: "center", titleSize: 18 },
        ], arrows: [{ from: [1.95, 0.5], to: [2.85, 0.5], label: "in" }, { from: [6.15, 0.5], to: [7.05, 0.5], label: "out" }] },
        { type: "cols", gap: 0.4, ratio: [1.2, 1], cols: [
          [{ type: "code", size: 10.5, code: `def add_delivery(amount):\n    if amount > 999:\n        return amount\n    return amount + 49\nprint(add_delivery(799))     # 848\nprint(add_delivery(2499))    # 2499` }],
          [{ type: "text", size: 13.5, text: "**def** gives the job a name.\n**amount** is what goes in.\n**return** hands the answer back.\nNothing happens until you use it: add_delivery(799)." }],
        ] },
        point("In this course, the \"tools\" of an AI agent are functions just like this one."),
      ],
    },
    lesson({
      title: "print Is Not return",
      file: "00_13_functions.py",
      what: "print shows a value to you. return gives it back to the program, so the next line can use it.",
      whyTitle: "Think of a shop counter",
      why: ["print: the clerk reads the bill aloud.", "return: the clerk hands you the bill.", "None is Python's word for \"nothing\"."],
      code:
`def only_prints(amount):
    print("Inside the function:", amount + 49)

result = only_prints(799)
print("What came back:", result)

to_pay = add_delivery(799)      # this one returns
print("Two orders like this:", to_pay * 2)`,
      out: `Inside the function: 848\nWhat came back: None\nTwo orders like this: 1696`,
      size: 10.5, split: [1, 1.5],
      takeaway: "Need the answer later? Use return.",
    }),
    lesson({
      title: "Handy Extras for Functions",
      file: "00_14_functions_more.py",
      what: "Give a value a default, and people can leave it out. Name the values, and the line explains itself.",
      whyTitle: "Inside stays inside",
      why: ["A variable made in a function lives only there.", "A variable outside with the same name is a different box."],
      code:
`def days_left_to_return(days_since_delivery, allowed_days=7):
    return allowed_days - days_since_delivery

print("Mouse   :", days_left_to_return(5))
print("Keyboard:", days_left_to_return(5, 10))
print("Keyboard:", days_left_to_return(
    days_since_delivery=5, allowed_days=10))`,
      out: `Mouse   : 2\nKeyboard: 5\nKeyboard: 5`,
      size: 10.5, split: [1, 1.65],
      takeaway: "allowed_days=7 means: 7, unless you say otherwise.",
    }),
    lesson({
      title: "Sorting – and lambda",
      file: "00_14_functions_more.py",
      what: "To sort orders, Python must know what to sort by: the name or the amount? We tell it with a tiny function.",
      whyTitle: "Read the lambda aloud",
      why: ["lambda order: order[1]", "\"For an order, give me the item at position 1.\"", "That is the amount."],
      code:
`orders = [("Laptop", 65000), ("Mouse", 799),
          ("Mobile", 24999)]

def get_amount(order):
    return order[1]

print(sorted(orders, key=get_amount))
# the same, in one line
print(sorted(orders, key=lambda order: order[1]))`,
      out: `[('Mouse', 799), ('Mobile', 24999), ('Laptop', 65000)]\n[('Mouse', 799), ('Mobile', 24999), ('Laptop', 65000)]`,
      size: 10.5, split: [1, 1.6],
      takeaway: "lambda = a tiny function without a name.",
    }),
    lesson({
      title: "Using Code Others Wrote",
      file: "00_15_modules.py",
      what: "A module is a file full of ready-made functions. import lets you use them.",
      whyTitle: "Three places they come from",
      why: ["**Python itself**: math, datetime, random.", "**You**: our file shop_tools.py.", "**The internet**: install first, e.g. langchain."],
      code:
`import math
from datetime import date, timedelta
import shop_tools            # our own file

print("Boxes needed:", math.ceil(17 / 5))

delivered_on = date(2026, 11, 20)
last_day = delivered_on + timedelta(days=7)
print("Last day to return:", last_day)

to_pay = shop_tools.add_delivery(799)
print("To pay:", shop_tools.rupees(to_pay))`,
      out: `Boxes needed: 4\nLast day to return: 2026-11-27\nTo pay: Rs 848`,
      size: 10.5, outSize: 10, outLeft: true, split: [1, 1.35],
      takeaway: "Look for a ready-made one before you write your own.",
    }),
    lesson({
      title: "Saving Text in a File",
      file: "00_16_text_files.py",
      what: "Variables are forgotten when the program ends. A file stays.",
      left: [{ type: "table", size: 12, widths: [0.7, 2.4], head: ["Letter", "What it does"], rows: [
        ["\"w\"", "write: starts with an empty file (old text is lost!)"],
        ["\"a\"", "add: writes at the end"],
        ["nothing", "read the file"],
      ] }],
      code:
`with open(NOTES, "w", encoding="utf-8") as file:
    file.write("Call Asha about her mouse\\n")

with open(NOTES, "a", encoding="utf-8") as file:
    file.write("Send the invoice to Neha\\n")

with open(NOTES, encoding="utf-8") as file:
    print(file.read())`,
      out: `Call Asha about her mouse\nSend the invoice to Neha`,
      size: 10.5, outSize: 10, split: [1, 1.45],
      note: "**\\n** = new line. **utf-8** lets you save any language. **with** closes the file for you.",
      takeaway: "\"w\" wipes the file. \"a\" adds to it.",
    }),
    lesson({
      title: "Reading a Table: CSV",
      file: "00_17_csv_files.py",
      what: "A CSV file is a table saved as plain text, with commas between the columns. Excel can open it.",
      left: [{ type: "trace", size: 10.5, trace: `day,product,city,quantity,price\nMon,Mouse,Pune,4,799\nMon,Laptop,Mumbai,1,65000\n...` }],
      code:
`with open(SALES, encoding="utf-8") as file:
    rows = list(csv.DictReader(file))
print("Rows:", len(rows))

total = 0
for row in rows:
    total = total + int(row["quantity"]) * int(row["price"])
print(f"Sales this week: Rs {total:,}")`,
      out: `Rows: 10\nSales this week: Rs 226,876`,
      size: 10.5, split: [1, 1.6],
      note: "Each row becomes a dictionary. Everything in it is text, so we need **int()** before the maths.",
      takeaway: "A CSV file becomes a list of dictionaries.",
    }),
    lesson({
      title: "JSON: How Programs Send Data",
      file: "00_18_json.py",
      what: "JSON is a dictionary written as text. Websites and AI models send their answers this way.",
      flow: [
        { icon: "FaRobot", label: "AI sends text" },
        { icon: "FaRightLeft", label: "json.loads" },
        { icon: "FaPython", label: "A dictionary" },
      ],
      whyTitle: "Two directions",
      why: ["**json.loads** – text to dictionary.", "**json.dumps** – dictionary to text."],
      code:
`# Imagine this text came from an AI model
reply = '{"mood": "angry", "urgent": true}'

answer = json.loads(reply)
print(answer["mood"])
if answer["urgent"]:
    print("Pass this one to a person now.")`,
      out: `angry\nPass this one to a person now.`,
      size: 10.5, split: [1, 1.5],
      takeaway: "Text in, dictionary out – then use it as usual.",
    }),
    {
      kind: "explainer",
      title: "How to Read an Error Message",
      demo: "Concept",
      split: [1, 1.5],
      what: "Red text is not a disaster. It is Python telling you what went wrong and where. Everybody sees it every day.",
      whyTitle: "Three steps",
      why: ["1. Read the **last line** first: what went wrong.", "2. Look at the **line number**: where.", "3. Still stuck? Search for the last line, or ask an AI assistant."],
      exampleTitle: "Read from the bottom up",
      trace:
`Traceback (most recent call last):
  File "shop.py", line 2, in <module>
    quantity = int("two")
ValueError: invalid literal for int()
            with base 10: 'two'`,
      traceSize: 11,
      right: [
        { type: "text", size: 13, text: "**What:** \"two\" can't be turned into a number.\n**Where:** the file shop.py, line 2." },
      ],
      takeaway: "Start at the last line. It tells you what happened.",
    },
    {
      title: "Errors Every Beginner Meets",
      demo: "Concept",
      blocks: [
        { type: "table", size: 11, widths: [1.75, 2.6, 2.3, 2.35], head: ["Python says", "What it means", "You wrote", "Fix"], rows: [
          ["SyntaxError", "A sign is missing: a bracket, quote or :", "if amount > 999", "if amount > 999:"],
          ["IndentationError", "The spaces at the start of a line are wrong", "print() right under if", "Move it 4 spaces right"],
          ["NameError", "Python doesn't know this name", "print(pirce)", "print(price)"],
          ["TypeError", "Text and a number were mixed", "\"Rs \" + 799", "f\"Rs {799}\""],
          ["ValueError", "The value makes no sense here", "int(\"two\")", "int(\"2\")"],
          ["IndexError", "There is no such position in the list", "basket[3], with 3 items", "basket[2] or basket[-1]"],
          ["KeyError", "There is no such name in the dictionary", "order[\"phone\"]", "order.get(\"phone\")"],
          ["ModuleNotFoundError", "The module isn't installed", "import pandas", "pip install pandas"],
        ] },
        point("Most of the time it is a typing mistake. Check the line it names – and the one above it."),
      ],
    },
    lesson({
      title: "When Things Go Wrong: try and except",
      file: "00_19_errors.py",
      what: "Put the risky line under try. If it fails, Python jumps to except instead of stopping the whole program.",
      flow: [
        { icon: "FaPlay", label: "try it" },
        { icon: "FaTriangleExclamation", label: "it fails" },
        { icon: "FaLifeRing", label: "except helps" },
      ],
      whyTitle: "Where you will need it",
      why: ["People type strange things.", "Files go missing.", "The internet, and AI models, don't always answer."],
      code:
`try:
    quantity = int("two")
    print("This line is skipped.")
except ValueError:
    print("Please type a number, like 2.")

print("The program is still running.")`,
      out: `Please type a number, like 2.\nThe program is still running.`,
      split: [1, 1.3],
      takeaway: "try the risky part; except says what to do if it fails.",
    }),
    lesson({
      title: "A Different Answer for Each Problem",
      file: "00_19_errors.py",
      what: "One function, two things that can go wrong. Each gets its own friendly message.",
      whyTitle: "Good to know",
      why: ["Name the error you expect.", "**raise** ValueError(\"…\") makes your own error."],
      code:
`prices = {"Mouse": 799, "Keyboard": 2499}

def get_total(product, quantity_text):
    try:
        return prices[product] * int(quantity_text)
    except KeyError:
        return f"Sorry, we don't sell '{product}'."
    except ValueError:
        return f"'{quantity_text}' is not a number."

print(get_total("Mouse", "2"))
print(get_total("Printer", "2"))
print(get_total("Mouse", "many"))`,
      out: `1598\nSorry, we don't sell 'Printer'.\n'many' is not a number.`,
      size: 10, outSize: 10, outLeft: true, split: [1, 1.4],
      takeaway: "Tell people what to do, not just that it failed.",
    }),
    {
      title: "A Class Is a Plan",
      demo: D + "00_20_classes.py",
      blocks: [
        big("One cookie cutter, many cookies. A **class** is the cutter. The things you make with it are **objects**."),
        { type: "diagram", h: 2.1, boxes: [
          { x: 0, y: 0.05, w: 3.5, h: 1.95, color: "purple", icon: "FaCookieBite", title: "class Order (the plan)", text: "**It knows:** order_id, product, amount, status\n\n**It can do:** ship(), show()", size: 13.5 },
          { x: 5.0, y: 0, w: 4.0, h: 0.95, color: "blue", title: "mouse_order", text: "102, Mouse, Rs 799, Shipped", size: 13.5 },
          { x: 5.0, y: 1.15, w: 4.0, h: 0.95, color: "green", title: "laptop_order", text: "101, Laptop, Rs 65000, Placed", size: 13.5 },
        ], arrows: [{ from: [3.55, 0.9], to: [4.95, 0.52] }, { from: [3.55, 1.45], to: [4.95, 1.6] }] },
        { type: "text", size: 13.5, text: "Each order has its own values. Shipping the mouse does nothing to the laptop." },
        point("A class keeps the data and the jobs that go with it in one place."),
      ],
    },
    lesson({
      title: "Our First Class",
      file: "00_20_classes.py",
      what: "The functions inside a class are the jobs it can do.",
      whyTitle: "Two strange words",
      why: ["**__init__** runs by itself for every new order and fills in the values.", "**self** means \"this order\"."],
      code:
`class Order:
    def __init__(self, order_id, product, amount):
        self.order_id = order_id
        self.product = product
        self.amount = amount
        self.status = "Placed"

    def ship(self):
        self.status = "Shipped"

mouse_order = Order(102, "Mouse", 799)
print(mouse_order.status)
mouse_order.ship()
print(mouse_order.status)`,
      out: `Placed\nShipped`,
      size: 10, outLeft: true, split: [1, 1.35],
      takeaway: "Make it with Order(…), then use the dot: order.ship().",
    }),
    lesson({
      title: "A Class That Builds on Another",
      file: "00_21_classes_that_build_on_others.py",
      what: "A keyboard is a product too. It gets everything from Product; we write only what is different.",
      whyTitle: "Why you need this",
      why: ["Brackets: the class we build on.", "Later: class State(TypedDict):"],
      code:
`class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def return_days(self):
        return 7

class Keyboard(Product):
    def return_days(self):
        return 10

print(Product("Mouse", 799).return_days())
print(Keyboard("Keyboard", 2499).return_days())`,
      out: `7\n10`,
      size: 10, outLeft: true, split: [1, 1.35],
      note: "This is called **inheritance**.",
      takeaway: "Take everything, change one thing.",
    }),
    {
      title: "A Database: Tables That Stay",
      demo: D + "00_22_database.py",
      blocks: [
        big("A database keeps tables, like sheets in Excel. You talk to it in **SQL**."),
        { type: "table", size: 10.5, widths: [0.7, 1.6, 1.3, 1.2, 1.3], head: ["id", "customer", "product", "amount", "status"], rows: [
          ["101", "Asha Rao", "Laptop", "65000", "Delivered"],
          ["102", "Asha Rao", "Mouse", "799", "Delivered"],
          ["103", "Rahul Sharma", "Mobile", "24999", "Shipped"],
        ] },
        { type: "table", size: 11, widths: [0.9, 1.0, 4.2], head: ["You want to", "SQL word", "Example"], headColor: "teal", rows: [
          ["Add", "INSERT", "INSERT INTO orders VALUES (102, 'Asha Rao', 'Mouse', 799, 'Delivered')"],
          ["Read", "SELECT", "SELECT id, product FROM orders WHERE customer = 'Asha Rao'"],
          ["Change", "UPDATE", "UPDATE orders SET status = 'Delivered' WHERE id = 103"],
          ["Remove", "DELETE", "DELETE FROM orders WHERE id = 101"],
        ] },
        point("Four words – add, read, change, remove – do nearly everything."),
      ],
    },
    lesson({
      title: "The Database from Python",
      file: "00_22_database.py",
      what: "SQLite comes with Python, and the whole database is one file. No setup needed.",
      whyTitle: "Two rules",
      why: ["Put **?** where a value goes. It is the safe way.", "**commit()** saves your changes."],
      code:
`db = sqlite3.connect(os.path.join(FOLDER, "practice.db"))

name = "Asha Rao"
for row in db.execute(
        "SELECT id, product FROM orders WHERE customer = ?",
        (name,)):
    print(row)

db.execute("UPDATE orders SET status = ? WHERE id = ?",
           ("Delivered", 103))

db.commit()
db.close()`,
      out: `(101, 'Laptop')\n(102, 'Mouse')`,
      size: 10.5, outLeft: true, split: [1, 1.6],
      takeaway: "Connect, ask, commit, close.",
    }),
    lesson({
      title: "Whole Tables at Once: pandas",
      file: "00_23_tables_and_charts.py",
      what: "pandas is like Excel inside Python: one line, every row.",
      whyTitle: "Always look first",
      why: ["head() shows the first rows."],
      code:
`sales = pd.read_csv(os.path.join(FOLDER, "data", "sales.csv"))
sales["total"] = sales["quantity"] * sales["price"]
print("Total sales :", sales["total"].sum())

by_product = sales.groupby("product")["total"].sum() \\
                  .sort_values(ascending=False)
print(by_product)`,
      out: `Total sales : 226876\nproduct\nLaptop      130000\nMobile       74997\nMouse        14382\nKeyboard      7497`,
      size: 10, outSize: 10, outLeft: true, split: [1, 1.65],
      takeaway: "groupby = one total for each product.",
    }),
    {
      kind: "explainer",
      title: "A Picture Says It Faster",
      demo: D + "00_23_tables_and_charts.py",
      split: [1, 1.35],
      what: "We sold 18 mice and only 2 laptops. Yet the laptops brought in nine times as much money.",
      left: [{ type: "code", caption: "The code", size: 10, code: `by_product.plot(kind="bar",\n    title="Sales this week (Rs)",\n    color="#1A7F8E", rot=0,\n    figsize=(6, 3.6))\nplt.tight_layout()\nplt.savefig(os.path.join(FOLDER,\n    "sales_chart.png"), dpi=150)` }],
      exampleTitle: "sales_chart.png",
      right: [{ type: "image", src: "python_sales_chart.png", alt: "Bar chart of sales this week in rupees: Laptop 130000, Mobile 74997, Mouse 14382, Keyboard 7497" }],
      takeaway: "Look at your data before you build anything on it.",
    },
    {
      kind: "explainer",
      title: "Three Signs You Will See Later",
      demo: D + "00_24_signs_you_will_see_later.py",
      split: [1, 1.4],
      what: "The rest of the course is full of these. You only need to recognise them for now.",
      left: [{ type: "table", size: 12, widths: [0.9, 2.2], head: ["You see", "It means"], rows: [
        [": str", "text goes in here"],
        ["-> int", "a whole number comes out"],
        ["\"\"\"…\"\"\"", "a note on what the function does"],
        ["@tool", "wrap something extra around this function"],
      ] }],
      exampleTitle: null,
      right: [
        { type: "code", caption: "Notes on a function", size: 11, code:
`def get_return_days(product: str) -> int:
    """Tell how many days a customer has to
    return a product."""
    if product == "Keyboard":
        return 10
    return 7` },
        { type: "code", caption: "The same kind of function in module 06", size: 11, code:
`@tool        # now an AI agent can use it
def get_return_days(product: str) -> int:
    ...` },
      ],
      terms: "Their names: **type hints**, **docstring**, **decorator**.",
      takeaway: "An AI model reads the note to decide when to use the function.",
    },
    {
      title: "All Together: A Mini Shop Helper",
      demo: D + "00_25_mini_shop_helper.py",
      blocks: [
        { type: "text", size: 14, text: "It reads a question, picks a function, and answers. **No AI** yet." },
        { type: "diagram", h: 1.5, boxes: [
          { x: 0, y: 0.35, w: 2.3, h: 0.8, color: "blue", icon: "FaUser", title: "Question" },
          { x: 2.9, y: 0.25, w: 2.6, h: 1.0, color: "purple", icon: "FaMagnifyingGlass", title: "choose_job", text: "looks for words" },
          { x: 6.3, y: 0, w: 2.7, h: 0.42, color: "green", title: "\"return\" → explain_returns", titleSize: 12 },
          { x: 6.3, y: 0.54, w: 2.7, h: 0.42, color: "green", title: "\"order\" → find_order", titleSize: 12 },
          { x: 6.3, y: 1.08, w: 2.7, h: 0.42, color: "orange", title: "anything else → say_sorry", titleSize: 12 },
        ], arrows: [
          { from: [2.35, 0.75], to: [2.85, 0.75] }, { from: [5.55, 0.6], to: [6.25, 0.21] }, { from: [5.55, 0.75], to: [6.25, 0.75] }, { from: [5.55, 0.9], to: [6.25, 1.29] },
        ] },
        { type: "trace", size: 10, trace:
`Customer: Where is my order 103 ?
Helper  : Order 103 (Mobile): Shipped.

Customer: I want to send my mouse back
Helper  : Sorry, I can only help with orders and returns.` },
        point("\"Send back\" means \"return\" – but our helper only knows the word \"return\"."),
      ],
    },
    {
      title: "From This Helper to an AI Agent",
      demo: "Concept",
      blocks: [
        big("You already know most of the parts. The course swaps the weak one – guessing from words – for an AI model."),
        { type: "table", size: 13, widths: [2.0, 3.2, 3.8], head: ["Part", "Our helper", "An AI agent"], rows: [
          ["Understand", "looks for the word \"return\"", "a model understands \"send my mouse back\""],
          ["Choose", "if / elif in choose_job", "the model picks a function"],
          ["Do the work", "find_order, explain_returns", "the same functions, now called **tools**"],
          ["Look things up", "a dictionary", "a database, documents, the web"],
          ["Answer", "a fixed f-string", "a sentence the model writes"],
          ["Repeat", "a for loop over questions", "a while loop until the job is done"],
        ] },
        point("An agent is ordinary Python around an AI model."),
      ],
    },
    {
      title: "Quick Quiz: What Does It Print?",
      demo: "Concept",
      blocks: [
        { type: "text", size: 14, text: "Decide first, then type it in and check. The answers are on the next slide." },
        { type: "cols", gap: 0.3, cols: [
          [{ type: "code", caption: "1", size: 12, code: `print("5" + "5")` },
           { type: "code", caption: "2", size: 12, code: `names = ["Asha", "Rahul", "Neha"]\nprint(names[1])` },
           { type: "code", caption: "3", size: 12, code: `for n in range(1, 3):\n    print(n)` }],
          [{ type: "code", caption: "4", size: 12, code: `price = 100\ntotal = price * 2\nprice = 500\nprint(total)` },
           { type: "code", caption: "5", size: 12, code: `def add(a, b):\n    a + b\n\nprint(add(2, 3))` }],
        ] },
      ],
    },
    {
      title: "Quick Quiz: The Answers",
      demo: "Concept",
      blocks: [
        { type: "table", size: 13.5, widths: [0.4, 1.6, 6], head: ["", "It prints", "Why"], rows: [
          ["1", "55", "Both are text (quotes!), so + joins them. Without quotes it would be 10."],
          ["2", "Rahul", "Python counts from 0. Position 1 is the second name."],
          ["3", "1, then 2", "range(1, 3) stops before 3."],
          ["4", "200", "total was worked out while price was 100. It doesn't change by itself."],
          ["5", "None", "The function never says return, so nothing comes back."],
        ] },
        point("Got one wrong? Change the code a little, run it again, and see what happens. That is how everyone learns."),
      ],
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Library Loans",
      demo: D + "00_26_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "WorldReads is a public library in London, New York and Tokyo. Books are lent for 14 days. The starter file has four loans.",
      whyTitle: "Your problems",
      why: ["1. Print a sentence about one book.", "2. Print each loan: LATE or ok?", "3. Write days_late() and fine().", "4. Count the loans per branch.", "5. Find a loan the user asks for.", "6. Save the late loans as JSON."],
      exampleTitle: "To get started",
      trace:
`Emma    Pride and Prejudice   25 days
Emma    Persuasion             7 days
Aiko    Sapiens               10 days
Daniel  Python Crash Course   19 days

Fine: $0.50 for each late day,
      $20 at most

1 Emma Clarke - Pride and Prejudice: LATE
2 Emma Clarke - Persuasion: ok
...
Emma's fine: $5.50`,
      takeaway: "Do one problem at a time, and run it after every change.",
    },
    {
      kind: "summary",
      title: "Module 00 Summary",
      subtitle: "What you can do now",
      built: [
        { tag: "1–5", title: "Small programs", text: "print, variables, maths, text, input" },
        { tag: "6–8", title: "Decide and repeat", text: "if / elif / else, for, while" },
        { tag: "9–12", title: "Keep data together", text: "Lists, dictionaries, tuples, sets" },
        { tag: "13–15", title: "Reuse code", text: "Functions and modules" },
        { tag: "16–19", title: "Files and errors", text: "Text, CSV, JSON, try / except" },
        { tag: "20–25", title: "Bigger pieces", text: "Classes, a database, a chart, a shop helper" },
      ],
      takeaways: [
        "Python runs from top to bottom, one line at a time",
        "Quotes make it text; input() always gives text",
        "Python counts from 0",
        "return hands the answer back; print only shows it",
        "Read an error message from its last line",
      ],
      next: "Module 01: Python & AI Dev Environment Setup",
    },
  ],
};
