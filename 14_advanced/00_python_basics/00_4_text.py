# Working with text. An agent spends most of its time reading and writing text.

# Step 1: join two pieces of text with +
first_name = "Asha"
last_name = "Rao"
print(first_name + " " + last_name)

# Step 2: put values inside a sentence.
# Write f before the quotes, then the variable name in curly brackets.
product = "Mouse"
price = 799
print(f"{first_name} bought a {product} for Rs {price}.")
print(f"Two of them cost Rs {price * 2}.")
print(f"A laptop costs Rs {65000:,}.")       # :, puts a comma in big numbers
print(f"Per day: Rs {799 / 30:.2f}")         # :.2f shows 2 decimal places

# Step 3: tidy up a message from a customer
message = "   Where is my MOUSE?   "
clean = message.strip()                      # remove the spaces at both ends
print(clean)
print(clean.lower())                         # small letters
print(clean.upper())                         # capital letters
print(clean.replace("MOUSE", "keyboard"))    # swap a word

# Step 4: look for a word. "MOUSE" and "mouse" are different, so make it lower case first.
print("mouse" in clean)
print("mouse" in clean.lower())

# Step 5: how long is it, and what are the words?
print(len(clean), "characters")
words = clean.split()
print(words)
print(len(words), "words")

# Step 6: text over many lines uses three quotes. You will see this in every prompt.
prompt = f"""You are a helpful shop assistant.
The customer's name is {first_name}.
Answer in one short sentence."""
print(prompt)
