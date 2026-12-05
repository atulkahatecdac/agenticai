# 2_shop_stack – a multi-service agent stack with Docker Compose

The shop's support assistant split into five containers, the way a real service grows:

```
browser -> frontend (Streamlit, :8501) -> api (FastAPI) -> redis (job queue) -> worker (RAG + LLM) -> chroma (vectors)
```

| Service | What it does |
|---|---|
| `frontend/app.py` | Streamlit page: sends the question, waits for the job, shows the answer and its FAQ sources |
| `api/main.py` | `POST /ask` puts a job on the Redis queue and returns a job id at once; `GET /jobs/{id}`; `GET /health` |
| `worker/worker.py` | Loads the product FAQ into ChromaDB, then takes jobs from the queue: finds 2 FAQ entries, asks the LLM, stores the answer |
| `redis` | The queue and the job results (with a health check) |
| `chroma` | The vector database; its data lives in the `chroma_data` volume, so it survives `docker compose down` |

Only port 8501 is published. The containers reach each other by service name (`http://api:8000`,
`redis://redis:6379`, `chroma:8000`). Only the worker gets the API key (`env_file: .env`).

## Run it

```powershell
cd 14_advanced/18_Dockerizing/2_shop_stack
copy .env.example .env                       # then put your OPENAI_API_KEY in .env
docker compose up -d --build                 # first build takes a few minutes
docker compose ps                            # api and redis: (healthy)
docker compose logs worker                   # "Worker ready: 5 FAQ entries in ChromaDB"
```

Open http://localhost:8501 and ask "Can I return a keyboard after a week?".
Our run: "Yes, you can return the keyboard within 10 days from delivery..." – sources: Product: Keyboard, Product: Mouse.

More workers, no code change – the queue shares the jobs out:

```powershell
docker compose up -d --scale worker=3
docker compose logs worker                   # worker-2 / worker-3 pick up jobs too
docker compose down                          # add -v to delete the Chroma volume as well
```

## Run it on AWS (EC2)

The simplest path: one EC2 virtual machine running the same `docker compose` command.

**1. Launch an instance** (EC2 console → **Launch instance**)

| Setting | Value |
|---|---|
| AMI | Ubuntu Server 24.04 LTS |
| Instance type | `t3.medium` (4 GB RAM – five containers, including ChromaDB) |
| Key pair | Create one, download the `.pem` file |
| Security group | SSH (22) from **My IP**; Custom TCP **8501** from **My IP** |
| Storage | 20 GB gp3 |

Do not open any other port – the API, Redis and Chroma stay private, exactly as on your laptop.

**2. Connect and install Docker**

```bash
ssh -i my-key.pem ubuntu@<public-ip>
curl -fsSL https://get.docker.com | sudo sh     # Docker Engine + the compose plugin
sudo usermod -aG docker ubuntu                  # run docker without sudo
exit                                            # log out and back in for the group to apply
ssh -i my-key.pem ubuntu@<public-ip>
```

**3. Get the code and the key**

```bash
git clone https://github.com/YOUR_USERNAME/agenticai.git
cd agenticai/14_advanced/18_Dockerizing/2_shop_stack
cp .env.example .env && nano .env && chmod 600 .env
```

**4. Start it** – `docker compose up -d --build`, then open `http://<public-ip>:8501`.
Every service has `restart: unless-stopped`, so the stack comes back by itself after a reboot.

**5. Clean up** – `docker compose down`, then **stop** or **terminate** the instance so it stops costing money.

### From demo to production on AWS

| Concern | Demo above | Production |
|---|---|---|
| Secrets | `.env` file on the VM | AWS Secrets Manager or SSM Parameter Store |
| Images | built on the VM | built in CI, pushed to Amazon ECR (see `../3_ci_cd_cloud_deploy`) |
| Running | one VM, `docker compose` | ECS on Fargate, one service per container |
| HTTPS | plain HTTP on 8501 | a load balancer with a certificate, port 443 only |
| Updates | `git pull && docker compose up -d --build` | blue/green or canary releases (`../3_ci_cd_cloud_deploy`) |
