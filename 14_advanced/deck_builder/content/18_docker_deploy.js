const M = "18_Dockerizing/";
const API = M + "1_shop_api/";
const STACK = M + "2_shop_stack/";
const CI = M + "3_ci_cd_cloud_deploy/";

module.exports = {
  section: "Module 18 – Dockerizing and Deploying",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 18",
      title: "Dockerizing and Deploying AI Agents",
      subtitle: "Package an agent as an image, run whole stacks with Compose, and release new versions safely",
      goals: [
        { icon: "FaDocker", title: "Understand images and containers", text: "layers and the build cache" },
        { icon: "FaFileCode", title: "Write a good Dockerfile", text: "multi-stage, non-root, with a health check" },
        { icon: "FaLayerGroup", title: "Compose a multi-service stack", text: "front end, API, Redis queue, worker, ChromaDB" },
        { icon: "FaCloud", title: "Ship it to the cloud", text: "EC2; Cloud Run and ECS from a GitHub Actions pipeline" },
        { icon: "FaCodeBranch", title: "Release without downtime", text: "secrets as files; blue/green and canary" },
      ],
      agenda: [
        "Docker key terms; the shop assistant in one image",
        "Multi-stage builds, health checks, a non-root user",
        "Compose: a five-container agent stack with a queue",
        "Running the stack on AWS (EC2)",
        "Secrets as files; CI/CD with GitHub Actions",
        "Google Cloud Run and AWS ECS (Fargate)",
        "Blue/green (hands-on) and canary deployment",
      ],
    },
    {
      kind: "explainer",
      title: "Docker in Four Words",
      demo: "Concept",
      what: "Docker packs an app with everything it needs into an image. Run the image anywhere, and you get the same container.",
      flow: [
        { icon: "FaFileCode", label: "Dockerfile" },
        { icon: "FaBoxOpen", label: "Image" },
        { icon: "FaCube", label: "Container" },
      ],
      whyTitle: "The four words",
      why: [
        "**Image:** the app plus all it needs.",
        "**Container:** a running copy of an image.",
        "**Layer:** one Dockerfile step.",
        "**Build cache:** reuses unchanged layers.",
      ],
      exampleTitle: "Why it helps",
      trace:
`"It works on my machine"
  -> it works in the image
  -> it works on any machine
     that runs Docker`,
      takeaway: "Build once, run the same everywhere.",
    },
    { kind: "image", src: "docker_image_layers.png", alt: "Images are built in layers; identical layers are reused from the build cache", demo: "Concept" },
    {
      kind: "explainer",
      title: "Your First Agent Container",
      demo: API + "  ·  docker build -t shop-api:1.0 .",
      split: [1, 1.2],
      what: "The shop's support assistant (FastAPI, answers from the product FAQ) packed into one image, then run as a container.",
      flow: [
        { icon: "FaHammer", label: "docker build" },
        { icon: "FaPlay", label: "docker run" },
        { icon: "FaGlobe", label: "localhost:8030" },
      ],
      whyTitle: "Three good habits",
      why: [
        "**--env-file .env:** key at run time, not in the image.",
        "**HEALTHCHECK /health:** serving? (no LLM call).",
        "**Non-root user:** less damage if broken into.",
      ],
      exampleTitle: "Our run",
      code:
`docker build -t shop-api:1.0 .
docker run -d --name shop-api -p 8030:8000 ^
  --env-file .env shop-api:1.0

curl localhost:8030/health
# {"status":"ok","model":"gpt-4o-mini"}
POST /ask  "How long is the warranty on a mouse?"
# {"answer":"The warranty on a mouse is
#   6 months from delivery."}
POST /ask  ""                     # -> 422

docker ps            # Up 44 seconds (healthy)
docker exec shop-api whoami      # appuser
docker images shop-api:1.0       # 158MB`,
      codeSize: 8.5,
      takeaway: "Keys at run time, a health check, no root.",
    },
    {
      kind: "explainer",
      title: "Smaller Images: Build in Two Stages",
      demo: API + "Dockerfile",
      split: [1, 1.35],
      what: "Build tools are needed to install packages, not to run them. Install in one stage; copy only the result into a clean one.",
      flow: [
        { icon: "FaHammer", label: "Build stage" },
        { icon: "FaCopy", label: "Copy the venv" },
        { icon: "FaCube", label: "Small runtime" },
      ],
      why: [
        "Smaller: faster to download and start.",
        "Fewer tools inside: harder to attack.",
        "requirements.txt first – a code edit skips pip.",
      ],
      exampleTitle: "1_shop_api/Dockerfile",
      code:
`# Stage 1 - build
FROM python:3.12-slim AS builder
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
# Stage 2 - run
FROM python:3.12-slim
RUN useradd --create-home appuser
WORKDIR /app
COPY --from=builder /opt/venv /opt/venv
COPY main.py product_faq.txt ./
ENV PATH="/opt/venv/bin:$PATH"
USER appuser
HEALTHCHECK CMD python -c "...urlopen('http://localhost:8000/health')"
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`,
      codeSize: 8,
      takeaway: "Build fat, ship thin.",
    },
    {
      kind: "explainer",
      title: "A Five-Container Agent Stack",
      demo: STACK + "  ·  docker compose up -d --build  →  localhost:8501",
      split: [1, 1.2],
      what: "One Compose file describes the whole stack. The containers share a private network and find each other by service name.",
      flow: [
        { icon: "FaDesktop", label: "frontend" },
        { icon: "FaServer", label: "api + redis" },
        { icon: "FaGears", label: "worker + chroma" },
      ],
      whyTitle: "Compose ideas",
      why: [
        "**Only port 8501 is published.**",
        "**Volume:** Chroma's data survives compose down.",
        "**Health checks:** the front end waits for the API.",
      ],
      exampleTitle: "docker-compose.yml (condensed)",
      code:
`services:
  redis:   { image: redis:7-alpine, healthcheck: ... }
  chroma:
    image: chromadb/chroma:1.1.1
    volumes: [chroma_data:/data]
  api:
    build: ./api
    depends_on: { redis: { condition: service_healthy } }
  worker:
    build: ./worker
    env_file: .env                 # OPENAI_API_KEY
  frontend:
    build: ./frontend
    ports: ["8501:8501"]
    environment: { API_URL: "http://api:8000" }
    depends_on: { api: { condition: service_healthy } }
volumes:
  chroma_data:`,
      codeSize: 8,
      takeaway: "One file, one command, a whole stack.",
    },
    {
      kind: "explainer",
      title: "Handing Slow Work to Workers",
      demo: STACK + "api/main.py, worker/worker.py",
      split: [1, 1.3],
      what: "LLM calls are slow. The API puts each question on a Redis queue and replies with a job id; workers do the RAG + LLM work.",
      flow: [
        { icon: "FaServer", label: "api: queue it" },
        { icon: "FaListOl", label: "redis" },
        { icon: "FaGears", label: "worker: do it" },
      ],
      why: [
        "The API answers at once – never stuck on an LLM.",
        "Busy? Add workers, no code change.",
      ],
      exampleTitle: "Our run",
      trace:
`POST /ask "Can I return a keyboard after a week?"
  -> {"job_id": "45983bf0"}
GET /jobs/45983bf0
  -> {"status": "done", "answer": "Yes, ... within
      10 days from delivery...", "sources": [...]}

docker compose up -d --scale worker=3
  worker-2 | job 79059e4a done
  worker-2 | job 61d63c93 done
  worker-3 | job a0a34254 done`,
      terms: "A bug we hit: idle workers crashed until we set **socket_timeout=30** (longer than the 5 s wait).",
      takeaway: "Queue the slow work; scale the workers.",
    },
    {
      kind: "explainer",
      title: "On AWS: Start a Virtual Machine",
      demo: STACK + "README.md  →  Run it on AWS (EC2)",
      split: [1, 1.15],
      what: "The simplest way to the cloud: one virtual machine (EC2) running the same docker compose command as your laptop.",
      whyTitle: "Watch out",
      why: [
        "Open only 8501 – the API, Redis and Chroma stay private.",
        "The public IP changes on stop/start (an Elastic IP keeps it).",
        "Stop or terminate it when done – billed by the second.",
      ],
      exampleTitle: "Launch settings",
      right: [
        { type: "table", size: 10.5, widths: [1.4, 3.0], head: ["Setting", "Value"], rows: [
          ["AMI", "Ubuntu Server 24.04 LTS"],
          ["Instance type", "t3.medium – 4 GB for five containers"],
          ["Key pair", "Create one; download the .pem"],
          ["Security group", "SSH 22 and TCP 8501, from My IP"],
          ["Storage", "20 GB gp3"],
        ] },
      ],
      takeaway: "One VM, the same compose file.",
    },
    {
      kind: "explainer",
      title: "On AWS: Deploy with Compose",
      demo: STACK + "  ·  http://<public-ip>:8501",
      split: [1, 1.35],
      what: "Log in to the VM, install Docker, clone your fork, add the key, start.",
      flow: [
        { icon: "FaDocker", label: "Install" },
        { icon: "FaCodeBranch", label: "Clone + key" },
        { icon: "FaPlay", label: "Start" },
      ],
      whyTitle: "Afterwards",
      why: [
        "Open http://<public-ip>:8501.",
        "Survives reboots (restart: unless-stopped).",
        "Update: git pull && docker compose up -d --build.",
      ],
      exampleTitle: "On the VM (ssh -i my-key.pem ubuntu@<ip>)",
      code:
`# 1. Docker Engine + compose plugin
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu   # log out and in

# 2. Code and secret
git clone https://github.com/YOUR_USERNAME/agenticai.git
cd agenticai/14_advanced/18_Dockerizing/2_shop_stack
cp .env.example .env && nano .env   # OPENAI_API_KEY
chmod 600 .env

# 3. Start
docker compose up -d --build
docker compose ps        # api and redis "healthy"`,
      codeSize: 8.5,
      takeaway: "Same commands as your laptop – on a VM.",
    },
    {
      kind: "explainer",
      title: "From Demo to Production on AWS",
      demo: "Concept",
      split: [1, 1.7],
      what: "The same containers – but real users need safer secrets, HTTPS, a fixed address and careful updates.",
      whyTitle: "The big three",
      why: [
        "Secrets in a vault, not a file.",
        "HTTPS on 443 only.",
        "Gradual releases (next slides).",
      ],
      exampleTitle: "Demo → production",
      right: [
        { type: "table", size: 10, widths: [0.95, 1.4, 2.65], head: ["", "EC2 demo", "Production"], rows: [
          ["Secrets", ".env on the VM", "Secrets Manager / SSM"],
          ["Images", "Built on the VM", "Built in CI, stored in ECR"],
          ["Running", "One VM, compose", "ECS on Fargate, or App Runner"],
          ["HTTPS", "Plain HTTP :8501", "Load balancer + certificate, 443"],
          ["Address", "Public IP", "Elastic IP or a Route 53 domain"],
          ["Updates", "git pull, rebuild", "Blue/green or canary"],
        ] },
      ],
      takeaway: "Same containers; safer plumbing around them.",
    },
    {
      kind: "explainer",
      title: "Secrets as Files",
      demo: CI + "docker-compose.yml  ·  app/config.py",
      split: [1, 1.15],
      what: "Mount the API key as a file inside the container. It isn't in the image, isn't shown by docker inspect, and isn't passed to child processes.",
      flow: [
        { icon: "FaFileShield", label: "Secret file" },
        { icon: "FaFolderOpen", label: "/run/secrets" },
        { icon: "FaCode", label: "App reads it" },
      ],
      why: [
        "Tested: env shows only the _FILE path.",
        "Kubernetes, Cloud Run, ECS all do this.",
        "CI logs in by OIDC – no stored keys.",
      ],
      exampleTitle: "Compose + the app",
      code:
`services:
  agent:
    environment:
      OPENAI_API_KEY_FILE: /run/secrets/openai_api_key
    secrets: [openai_api_key]
secrets:
  openai_api_key:
    file: ./secrets/openai_api_key.txt   # git-ignored

# app/config.py
def secret(name):
    path = os.getenv(f"{name}_FILE")       # file first
    if path and os.path.exists(path):
        return open(path).read().strip()
    return os.getenv(name)                  # fallback`,
      codeSize: 8.5,
      takeaway: "Keys as files, not as settings anyone can print.",
    },
    {
      kind: "explainer",
      title: "Automatic Releases with GitHub Actions",
      demo: CI + ".github/workflows/ci-cd.yml",
      split: [1, 1.15],
      what: "Every push is tested. Every merge to main is built, sent to 10% of users, approved by a person, then released to all.",
      flow: [
        { icon: "FaVial", label: "Test" },
        { icon: "FaBoxOpen", label: "Build + push" },
        { icon: "FaDove", label: "Canary 10%" },
        { icon: "FaUserCheck", label: "Approve → 100%" },
      ],
      why: [
        "Tests use a fake LLM: 5 tests, no key.",
        "The image tag is the git commit ID.",
        "The old version stays, ready for rollback.",
      ],
      exampleTitle: "ci-cd.yml (excerpt)",
      code:
`deploy-cloud-run:
  needs: test
  if: github.ref == 'refs/heads/main'
  permissions:
    id-token: write     # OIDC: no cloud keys
  steps:
    - uses: google-github-actions/auth@v2
      with:
        workload_identity_provider: \${{ secrets.WIP }}
    - run: |
        docker build -t "$IMAGE" .
        docker push "$IMAGE"
        gcloud run deploy agent-service \\
          --image "$IMAGE" --no-traffic --tag canary`,
      terms: "This is **CI/CD**. GitHub only runs workflows from the repo root's .github/workflows – copy it there.",
    },
    {
      kind: "explainer",
      title: "Google Cloud Run",
      demo: CI + "deploy/cloud_run_deploy.sh",
      split: [1, 1.3],
      what: "Give Cloud Run an image. It runs it, adds HTTPS, scales up with traffic and down to zero – and bills per request.",
      flow: [
        { icon: "FaBoxOpen", label: "Image" },
        { icon: "FaCloud", label: "Cloud Run" },
        { icon: "FaArrowsUpDown", label: "0 → 5 copies" },
      ],
      why: [
        "Idle costs nothing.",
        "Each deploy is a revision; split traffic between them.",
        "Stateless: local files vanish – use a database.",
      ],
      exampleTitle: "cloud_run_deploy.sh (condensed)",
      code:
`gcloud artifacts repositories create agents \\
  --repository-format=docker --location=asia-south1
printf '%s' "$KEY" | gcloud secrets create \\
  openai-api-key --data-file=-

docker build -t "$IMAGE" . && docker push "$IMAGE"

gcloud run deploy agent-service --image "$IMAGE" \\
  --region asia-south1 \\
  --set-secrets OPENAI_API_KEY=openai-api-key:latest \\
  --min-instances 0 --max-instances 5 --concurrency 20`,
      codeSize: 8.5,
      takeaway: "An image in, an HTTPS service out.",
    },
    {
      kind: "explainer",
      title: "AWS ECS on Fargate",
      demo: CI + "deploy/ecs-task-definition.json  ·  deploy/ecs_deploy.sh",
      split: [1, 1.15],
      what: "Containers with no servers to manage. A task definition says what to run; a service keeps the right number running.",
      flow: [
        { icon: "FaBoxOpen", label: "Push to ECR" },
        { icon: "FaFileLines", label: "Task definition" },
        { icon: "FaRotate", label: "Rolling update" },
      ],
      why: [
        "2 copies behind a load balancer.",
        "New copies must pass health checks before old ones stop.",
        "Logs in CloudWatch; secrets from Secrets Manager.",
      ],
      exampleTitle: "ecs-task-definition.json (excerpt)",
      code:
`"requiresCompatibilities": ["FARGATE"],
"cpu": "512", "memory": "1024",
"containerDefinitions": [{
  "name": "agent",
  "image": "<ECR image, set by the pipeline>",
  "secrets": [{ "name": "OPENAI_API_KEY",
    "valueFrom": "arn:aws:secretsmanager:..." }],
  "healthCheck": {
    "command": ["CMD-SHELL", "... /health"] },
  "logConfiguration": { "logDriver": "awslogs" }
}]`,
      takeaway: "Say what to run; AWS keeps it running.",
    },
    {
      kind: "explainer",
      title: "Blue/Green Releases",
      demo: "Concept",
      what: "Run the old version (blue) and the new one (green) side by side. Test green, then switch all traffic at once. Blue stays ready for a quick rollback.",
      flow: [
        { icon: "FaCircle", label: "Blue: live" },
        { icon: "FaVial", label: "Green: tested" },
        { icon: "FaRightLeft", label: "Switch" },
      ],
      why: [
        "Users never see a half-deployed version.",
        "Test the new version on real infrastructure first.",
        "Rollback = switch back.",
      ],
      exampleTitle: "Step by step",
      trace:
`1. blue runs v1.0 for everyone
2. deploy v2.0 to green
3. test green; users stay on blue
4. point the load balancer at green
5. keep blue for an instant rollback`,
      takeaway: "Two versions, one switch.",
    },
    {
      kind: "explainer",
      title: "Blue/Green on Your Laptop",
      demo: CI + "blue_green/  ·  .\\switch.ps1 green",
      split: [1, 1.2],
      what: "Two versions behind nginx. A small script checks the new one is ready, then points nginx at it.",
      flow: [
        { icon: "FaCircleCheck", label: "Ready?" },
        { icon: "FaRightLeft", label: "Point nginx" },
        { icon: "FaRotateRight", label: "Graceful reload" },
      ],
      whyTitle: "Measured during a switch",
      why: [
        "300 requests through the proxy.",
        "**0 failed.**",
        "44 answered by blue, then 256 by green.",
        "Reload lets old workers finish their requests.",
      ],
      exampleTitle: "Try it",
      code:
`docker compose up -d --build     # blue-1.0, green-2.0
curl.exe localhost:8028/version  # {"version":"blue-1.0"}
.\\switch.ps1 green               # -> green-2.0
.\\switch.ps1 blue                # rollback

# switch.ps1 (condensed)
docker compose exec -T $Color python -c "...ready..."
if ($LASTEXITCODE -ne 0) { exit 1 }
Set-Content active.conf "upstream live { server \${Color}:8000; }"
docker compose exec -T proxy nginx -s reload`,
      codeSize: 8.5,
      takeaway: "Check ready, switch, reload – nothing dropped.",
    },
    {
      kind: "explainer",
      title: "Canary Releases",
      demo: "Concept",
      split: [1, 1.05],
      what: "Give the new version to a few users first. Widen it step by step while it behaves; pull it back if it doesn't.",
      flow: [
        { icon: "FaDove", label: "5%" },
        { icon: "FaChartLine", label: "Watch" },
        { icon: "FaArrowUp", label: "Widen" },
      ],
      whyTitle: "Watch for",
      why: [
        "Errors and slowness.",
        "Answer quality and safety.",
        "A new prompt can fail silently – watch quality.",
      ],
      exampleTitle: "Share of users on each version",
      right: [
        { type: "table", size: 10.5, widths: [1.4, 1.3, 1.3], head: ["Stage", "v1.0", "v2.0"], rows: [
          ["Start", "100%", "0%"],
          ["Canary", "95%", "5%"],
          ["Widen", "75%", "25%"],
          ["Widen", "50%", "50%"],
          ["Done", "0%", "100%"],
        ] },
      ],
      takeaway: "A few users first, then everyone.",
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Ship the Library Assistant",
      demo: "18_Dockerizing/4_exercise_library/README.md   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. A Dockerfile for the module 02 API; the key not in the image.", "2. Compose: backend + front end, one published port.", "3. A volume so library.db survives a restart.", "4. Three changes before it runs on a cloud VM."],
      exampleTitle: "To get started",
      trace:
`cd 14_advanced/library_case
python create_library_db.py      # once

Members:  Emma Clarke, Daniel Brooks,
          Aiko Tanaka, Leo Clarke (child)
Today:    5 Dec 2026
Emma:     Pride and Prejudice, due 24 Nov - overdue
Rules:    library_rules.txt
FAQ:      library_faq.csv (16 questions)`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Module 18 Summary",
      subtitle: "What you built",
      built: [
        { tag: "1", title: "One container", text: "The shop assistant: multi-stage, non-root, healthy" },
        { tag: "2", title: "Five containers", text: "Front end, API, Redis queue, workers, ChromaDB" },
        { tag: "EC2", title: "The stack on AWS", text: "The same Compose file on one VM" },
        { tag: "3", title: "A pipeline to the cloud", text: "Tests, secrets as files, Cloud Run canary, ECS" },
        { tag: "ship", title: "Safe releases", text: "Blue/green with 0 dropped requests; canary" },
      ],
      takeaways: [
        "Images are layers – order the Dockerfile for caching",
        "Build in one stage, run in a slim one",
        "Pass secrets at run time, never in the image",
        "Queue slow LLM work; scale workers separately",
        "Release gradually and keep a rollback ready",
      ],
      next: "Module 19: Capstone Projects",
    },
  ],
};
