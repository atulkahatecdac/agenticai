# The shop's support assistant as a web service - the app we put in a container.
#   GET  /health  - is the service up? No LLM call: Docker's health check uses it
#   POST /ask     - a question in, an answer from the product FAQ out
# Without Docker:  uvicorn main:app --port 8000      With Docker: see README.md

import os
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from openai import OpenAI
from pydantic import BaseModel, Field

load_dotenv(override=True)      # on your laptop; in Docker the key arrives with --env-file

# Step 1: settings come from the environment, so the same image runs anywhere
MODEL = os.getenv("MODEL", "gpt-4o-mini")
FAQ = (Path(__file__).parent / "product_faq.txt").read_text(encoding="utf-8")

client = OpenAI()
app = FastAPI(title="Shop support assistant")


# Step 2: the request shape
class Question(BaseModel):
    question: str = Field(min_length=1, max_length=500)


# Step 3: a health check - fast, and it never calls the LLM
@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL}


# Step 4: the real work
@app.post("/ask")
def ask(body: Question):
    response = client.responses.create(
        model=MODEL,
        instructions="You are the shop's support assistant. Answer in 2 sentences, only from this FAQ:\n" + FAQ,
        input=body.question)
    return {"answer": response.output_text}
