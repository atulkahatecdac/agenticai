# 1_shop_api – one agent, one container

The shop's support assistant (`main.py`: `GET /health`, `POST /ask` over the product FAQ) packed into an image.
`product_faq.txt` is a copy of `10_mcp/data/product_faq.txt`: Docker can only copy files from inside this folder.

| File | What it shows |
|---|---|
| `main.py` | The FastAPI app; the model name comes from the environment (`MODEL`), the key too |
| `Dockerfile` | Two stages (build, then run), requirements before code for the build cache, a non-root user, a `HEALTHCHECK` |
| `.dockerignore` | Keeps `.env` and caches out of the image |
| `.env.example` | Copy to `.env` and fill in `OPENAI_API_KEY` – only the key this container needs |

## Run it

```powershell
cd 14_advanced/18_Dockerizing/1_shop_api
copy .env.example .env                    # then put your key in .env
docker build -t shop-api:1.0 .
docker run -d --name shop-api -p 8030:8000 --env-file .env shop-api:1.0
curl.exe localhost:8030/health            # {"status":"ok","model":"gpt-4o-mini"}
docker ps                                 # STATUS: Up ... (healthy) after about 30 s
docker exec shop-api whoami               # appuser - not root
docker run --rm -p 8031:8000 --env-file .env -e MODEL=gpt-4.1-mini shop-api:1.0   # same image, other model
docker rm -f shop-api
```

Open http://localhost:8030/docs and ask "How long is the warranty on a mouse?".
Our run: `{"answer":"The warranty on a mouse is 6 months from delivery."}`; the image is 158 MB.
