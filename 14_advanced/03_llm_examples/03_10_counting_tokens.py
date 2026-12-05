# Counting tokens with tiktoken - before you send a request.
# Tokens are what you pay for, and what fills the context window.
# The same message in English and in Hindi: the Hindi one needs far more tokens.

import sys
import tiktoken

sys.stdout.reconfigure(encoding="utf-8")   # Hindi letters crash a Windows console without this

encoding = tiktoken.encoding_for_model("gpt-4o-mini")

# Step 1: see the pieces a sentence is cut into
text = "My wireless mouse stopped clicking."
tokens = encoding.encode(text)
print(f"Text: {text!r}")
print(f"Tokens: {len(tokens)}")
for token_id in tokens:
    print(f"  {token_id:>6}  ->  {encoding.decode([token_id])!r}")

# Step 2: the same message in two languages
messages = {
    "English": "My wireless mouse stopped clicking after one week. Please replace it.",
    "Hindi": "मेरा वायरलेस माउस एक हफ्ते बाद क्लिक करना बंद कर गया। कृपया इसे बदल दें।",
}
print()
for language, message in messages.items():
    print(f"{language:<8} {len(message):>3} characters -> {len(encoding.encode(message)):>3} tokens")

# Step 3: tokens -> money (gpt-4o-mini input price: $0.15 per 1M tokens)
tokens_per_day = 2_000 * len(encoding.encode(messages["English"]))     # 2,000 customer messages a day
print(f"\n2,000 English messages a day = {tokens_per_day:,} input tokens = ${tokens_per_day * 0.15 / 1_000_000:.4f}")
