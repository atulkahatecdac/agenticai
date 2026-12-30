# Everything together: a small shop helper. There is no AI in it yet.
# It reads a question, picks the right function, and answers.

# Step 1: the data - a dictionary of dictionaries
orders = {
    101: {"product": "Laptop", "status": "Delivered"},
    102: {"product": "Mouse", "status": "Delivered"},
    103: {"product": "Mobile", "status": "Shipped"},
}
return_days = {"laptop": 7, "mouse": 7, "mobile": 7, "keyboard": 10}

# Step 2: the jobs our helper can do. Each job is one function.
def find_order(question):
    for word in question.split():
        if word.isdigit():                     # is this word a number?
            order = orders.get(int(word))
            if order is None:
                return f"I can't find order {word}."
            return f"Order {word} ({order['product']}): {order['status']}."
    return "Please give me your order number."

def explain_returns(question):
    for product, days in return_days.items():
        if product in question:
            return f"You can return a {product} within {days} days."
    return "Which product do you want to return?"

def say_sorry(question):
    return "Sorry, I can only help with orders and returns."

# Step 3: choose the job by looking for words in the question
def choose_job(question):
    if "return" in question:
        return explain_returns
    if "order" in question:
        return find_order
    return say_sorry

# Step 4: answer some questions
questions = [
    "Where is my order 103 ?",
    "Where is order 999 ?",
    "Can I return my keyboard ?",
    "I want to send my mouse back",
    "What is the weather today ?",
]
for question in questions:
    job = choose_job(question.lower())
    print("Customer:", question)
    print("Helper  :", job(question.lower()))
    print()

# Look at question 4. "Send back" means "return", but our helper only knows the word "return".
# An AI model understands the meaning. In this course, the model will do the job of choose_job().
