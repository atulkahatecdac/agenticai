# The API: it takes a question, puts it on a queue, and answers at once with a job id.
# The slow LLM work happens in the worker, so the API stays fast however busy it gets.
#   POST /ask           -> {"job_id": "..."}
#   GET  /jobs/{job_id} -> {"status": "waiting" | "done", "answer": ...}
#   GET  /health

import json
import os
import uuid
import redis
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

queue = redis.Redis.from_url(os.getenv("REDIS_URL", "redis://redis:6379/0"), decode_responses=True)
app = FastAPI(title="Shop API")


class Question(BaseModel):
    question: str = Field(min_length=1, max_length=500)


@app.get("/health")
def health():
    queue.ping()                      # fails (500) if Redis is down
    return {"status": "ok"}


# Step 1: put the job on the queue, remember it as "waiting"
@app.post("/ask")
def ask(body: Question):
    job_id = uuid.uuid4().hex[:8]
    queue.set(f"job:{job_id}", json.dumps({"status": "waiting"}), ex=3600)
    queue.lpush("jobs", json.dumps({"job_id": job_id, "question": body.question}))
    return {"job_id": job_id}


# Step 2: the front end asks for the result until it is done
@app.get("/jobs/{job_id}")
def job(job_id: str):
    data = queue.get(f"job:{job_id}")
    if data is None:
        raise HTTPException(status_code=404, detail=f"No job {job_id}")
    return json.loads(data)
