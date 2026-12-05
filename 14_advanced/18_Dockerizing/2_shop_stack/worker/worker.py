# The worker: it waits for jobs on the Redis queue, finds the right FAQ entries in ChromaDB,
# asks the LLM, and stores the answer back in Redis. Run several:
#   docker compose up -d --scale worker=3

import json
import os
from pathlib import Path
import chromadb
import redis
from chromadb.utils.embedding_functions import OpenAIEmbeddingFunction
from openai import OpenAI

# socket_timeout must be longer than the 5-second wait below, or the client gives up first
queue = redis.Redis.from_url(os.getenv("REDIS_URL", "redis://redis:6379/0"), decode_responses=True,
                             socket_timeout=30)
client = OpenAI()

# Step 1: the FAQ in ChromaDB (another container; its data lives in a Docker volume)
chroma = chromadb.HttpClient(host=os.getenv("CHROMA_HOST", "chroma"), port=8000)
faq = chroma.get_or_create_collection(
    "product_faq",
    embedding_function=OpenAIEmbeddingFunction(api_key=os.environ["OPENAI_API_KEY"],
                                               model_name="text-embedding-3-small"))
blocks = (Path(__file__).parent / "product_faq.txt").read_text(encoding="utf-8").strip().split("\n\n")
faq.upsert(ids=[str(i) for i in range(len(blocks))], documents=blocks)   # upsert: safe on every restart
print(f"Worker ready: {faq.count()} FAQ entries in ChromaDB", flush=True)

# Step 2: take one job at a time - BRPOP waits up to 5 seconds for one, then we ask again
while True:
    item = queue.brpop("jobs", timeout=5)
    if item is None:
        continue
    job = json.loads(item[1])
    found = faq.query(query_texts=[job["question"]], n_results=2)["documents"][0]
    response = client.responses.create(
        model=os.getenv("MODEL", "gpt-4o-mini"),
        instructions="You are the shop's support assistant. Answer in 2 sentences, only from:\n" + "\n\n".join(found),
        input=job["question"])
    result = {"status": "done", "answer": response.output_text, "sources": [b.splitlines()[0] for b in found]}
    queue.set(f"job:{job['job_id']}", json.dumps(result), ex=3600)
    print(f"job {job['job_id']} done", flush=True)
