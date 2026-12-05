# The shop's AI back end: one FastAPI app, four endpoints, built up in the module's order.
#   POST /chat          - a first LLM endpoint: Pydantic in, Pydantic out, async
#   POST /chat/stream   - the same answer, streamed word by word (Server-Sent Events)
#   POST /analyze       - three LLM questions at once with asyncio.gather
#   POST /summarize     - upload a .txt file, get a summary back
#
# Run it:  uvicorn backend:app --reload      then open http://127.0.0.1:8000/docs

import asyncio
import json
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from openai import AsyncOpenAI
from pydantic import BaseModel, Field

load_dotenv(override=True)

app = FastAPI(title="Shop AI back end")
client = AsyncOpenAI()

PERSONA = ("You are the support assistant of an online electronics shop in Pune. Answer in 2-3 sentences. "
           "Facts: Delivery takes 3-5 working days, Saturdays included, never on Sundays. "
           "Return for a refund: within 7 days of delivery (keyboards: 10 days). "
           "Warranty repairs: laptops 2 years, mobiles and keyboards 1 year, mice 6 months. "
           "If you don't know, say so.")


# Step 1: the request and response shapes - FastAPI checks every request against them
class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)

class ChatReply(BaseModel):
    reply: str


# Step 2: a first LLM endpoint (async: the server keeps serving others while the LLM thinks)
@app.post("/chat", response_model=ChatReply)
async def chat(request: ChatRequest):
    response = await client.responses.create(model="gpt-4o-mini", instructions=PERSONA,
                                             input=request.message)
    return ChatReply(reply=response.output_text)


# Step 3: streaming - send each piece of the answer as soon as the LLM writes it
@app.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    async def events():
        stream = await client.responses.create(model="gpt-4o-mini", instructions=PERSONA,
                                               input=request.message, stream=True)
        async for event in stream:
            if event.type == "response.output_text.delta":
                yield f"data: {json.dumps(event.delta)}\n\n"   # one SSE message per piece (JSON keeps line breaks safe)
        yield "data: [DONE]\n\n"
    return StreamingResponse(events(), media_type="text/event-stream")


# Step 4: three questions about one review, asked at the same time
async def ask(prompt):
    response = await client.responses.create(model="gpt-4o-mini", input=prompt)
    return response.output_text

@app.post("/analyze")
async def analyze(request: ChatRequest):
    summary, keywords, sentiment = await asyncio.gather(
        ask("Summarise in one sentence: " + request.message),
        ask("List three keywords, comma-separated: " + request.message),
        ask("One word - positive, negative or neutral: " + request.message))
    return {"summary": summary, "keywords": keywords, "sentiment": sentiment}


# Step 5: a file upload - a .txt document in, a summary out; anything else is a 400 error
@app.post("/summarize")
async def summarize(file: UploadFile):
    if not file.filename.endswith(".txt"):
        raise HTTPException(status_code=400, detail="Please upload a .txt file")
    text = (await file.read()).decode("utf-8")
    summary = await ask("Summarise this document in 3 bullet points:\n" + text[:8000])
    return {"filename": file.filename, "characters": len(text), "summary": summary}
