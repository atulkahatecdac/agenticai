# How real apps call LLMs: one small function builds the model from settings,
# and the rest of the code never names a provider.
#   - get_llm() reads LLM_PROVIDER and LLM_MODEL (from .env), with a default
#   - every call gets the same safety settings: a timeout and retries
#   - a fallback model takes over if the main one fails
# LangChain's init_chat_model knows OpenAI, Google, Ollama, Anthropic and more
# (each needs its package, e.g. langchain-openai). Ollama must be running for step 3.

import os
import time
from dotenv import load_dotenv
from langchain.chat_models import init_chat_model

load_dotenv(override=True)


# Step 1: the one place that knows about providers
def get_llm(provider=None, model=None):
    provider = provider or os.getenv("LLM_PROVIDER", "openai")
    model = model or os.getenv("LLM_MODEL", "gpt-4o-mini")
    return init_chat_model(model, model_provider=provider, temperature=0, timeout=30, max_retries=2)


# Step 2: app code - it gets a model and never asks which company runs it
def answer(llm, question):
    reply = llm.invoke([("system", "You are a shop's support assistant. Answer in one sentence."),
                        ("human", question)])
    return reply.content


question = "Can I return a mouse I bought 3 days ago?"

# Step 3: the same app code on three providers - only the settings change
for provider, model in [("openai", "gpt-4o-mini"),
                        ("google_genai", "gemini-2.5-flash-lite"),
                        ("ollama", "llama3.2")]:
    start = time.time()
    text = answer(get_llm(provider, model), question)
    print(f"{provider:<13} {model:<22} {time.time() - start:4.1f} s  {text}")

# Step 4: a fallback - if the main model fails, the next one answers
main = get_llm("openai", "gpt-no-such-model")          # broken on purpose
safe = main.with_fallbacks([get_llm("openai", "gpt-4o-mini")])
print("\nWith a fallback:", answer(safe, question))
