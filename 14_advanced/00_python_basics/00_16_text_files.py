# Files keep your data after the program has ended.
import os

# Step 1: work out where the file goes - in the same folder as this script
FOLDER = os.path.dirname(os.path.abspath(__file__))
NOTES = os.path.join(FOLDER, "my_notes.txt")

# Step 2: write. "w" makes a new file, or empties the old one!
# "with" closes the file for us at the end. "\n" means "go to a new line".
with open(NOTES, "w", encoding="utf-8") as file:
    file.write("Call Asha about her mouse\n")
    file.write("Order more keyboards\n")

# Step 3: add to the end. "a" keeps what is already there.
with open(NOTES, "a", encoding="utf-8") as file:
    file.write("Send the invoice to Neha\n")

# Step 4: read everything at once
with open(NOTES, encoding="utf-8") as file:
    text = file.read()
print(text)

# Step 5: read one line at a time
with open(NOTES, encoding="utf-8") as file:
    for number, line in enumerate(file, start=1):
        print(number, line.strip())        # strip() removes the "new line" at the end

# Step 6: is a file there?
print("my_notes.txt is there:", os.path.exists(NOTES))
print("other.txt is there   :", os.path.exists(os.path.join(FOLDER, "other.txt")))
