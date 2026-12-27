const M = "07_shop_assistant_app/";

module.exports = {
  section: "Session 7 – Building and Deploying End-to-End GenAI Applications",
  slides: [
    {
      kind: "opener",
      eyebrow: "Session 7",
      title: "Building and Deploying End-to-End GenAI Apps",
      subtitle: "From a script on your laptop to an app other people can use",
      goals: [
        { icon: "FaBrain", title: "The brain", text: "RAG code in its own file" },
        { icon: "FaServer", title: "The API", text: "a FastAPI back end" },
        { icon: "FaDesktop", title: "The page", text: "a Streamlit chat front end" },
        { icon: "FaDocker", title: "Ship it", text: "Docker, then the cloud" },
      ],
      agenda: [
        "From script to app",
        "The brain: shop_rag.py",
        "The API: backend.py",
        "The page: frontend.py",
        "Running it on your machine",
        "One image per service",
        "Two containers together",
        "Putting it online",
        "Exercise: the library app",
      ],
    },
    {
      kind: "explainer",
      title: "From Script to App",
      demo: M + "README.md",
      split: [1, 1.2],
      what: "A script runs once, for you. An app waits for questions from many people. We split it into three parts that talk over HTTP.",
      flow: [
        { icon: "FaDesktop", label: "Page" },
        { icon: "FaServer", label: "API" },
        { icon: "FaBrain", label: "RAG + LLM" },
      ],
      why: [
        "Change the page without touching the AI code.",
        "A mobile app can call the same API.",
        "Each part can run (and grow) on its own.",
      ],
      exampleTitle: "The Shop Assistant",
      trace:
`browser
   |
frontend.py   Streamlit chat page      port 8501
   |  POST /ask {"question": ...}
backend.py    FastAPI                  port 8000
   |  answer(question)
shop_rag.py   find 3 sentences -> gpt-4o-mini
   |
{"answer": ..., "sources": [...]}`,
      takeaway: "Page → API → brain.",
    },
    {
      kind: "explainer",
      title: "The Brain: shop_rag.py",
      demo: M + "shop_rag.py",
      split: [1, 1.3],
      what: "Session 3's RAG, as one function answer(question). The policy has only 24 sentences, so they fit in memory – no vector database needed.",
      why: [
        "Embed the sentences once, when the app starts.",
        "Small data → a numpy array; big data → a vector database.",
        "fastembed runs the same free MiniLM model – small, no PyTorch.",
        "Returns the answer and its sources.",
      ],
      exampleTitle: "The function",
      code:
`embedder = TextEmbedding("sentence-transformers/all-MiniLM-L6-v2")
VECTORS = np.array(list(embedder.embed(SENTENCES)))   # once

def answer(question):
    question_vector = next(iter(embedder.embed([question])))
    best = np.argsort(VECTORS @ question_vector)[::-1][:3]
    sources = [SENTENCES[i] for i in best]
    reply = client.responses.create(model="gpt-4o-mini",
        instructions="... using ONLY the policy ...",
        input="Policy:\\n" + "\\n".join(sources)
              + f"\\n\\nQuestion: {question}").output_text
    return reply, sources`,
      codeSize: 8.5,
      takeaway: "Keep the AI code in one plain function.",
    },
    {
      kind: "explainer",
      title: "The API: backend.py",
      demo: M + "backend.py",
      split: [1, 1.2],
      what: "FastAPI turns the function into a web address. Pydantic describes the request and the response, and FastAPI checks them.",
      why: [
        "/health – Docker and load balancers ask \"are you up?\"",
        "/ask – the real work.",
        "Free test page at /docs.",
      ],
      exampleTitle: "The code",
      code:
`app = FastAPI(title="Shop Assistant API")

class Question(BaseModel):
    question: str

class Answer(BaseModel):
    answer: str
    sources: list[str]

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/ask", response_model=Answer)
def ask(body: Question):
    reply, sources = answer(body.question)
    return Answer(answer=reply, sources=sources)`,
      codeSize: 8.5,
      takeaway: "A function becomes a URL.",
    },
    {
      kind: "explainer",
      title: "The Page: frontend.py",
      demo: M + "frontend.py",
      split: [1, 1.25],
      what: "A Streamlit chat page. It only shows messages and calls the API – the AI work happens in the back end.",
      why: [
        "st.session_state keeps the chat between re-runs.",
        "BACKEND_URL comes from the environment.",
        "Sources sit in a fold-out box.",
      ],
      exampleTitle: "The main part",
      code:
`BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")

question = st.chat_input("Type your question")
if question:
    st.chat_message("user").write(question)
    with st.spinner("Thinking..."):
        response = requests.post(f"{BACKEND_URL}/ask",
            json={"question": question}, timeout=60)
    data = response.json()

    with st.chat_message("assistant"):
        st.write(data["answer"])
        with st.expander("Sources"):
            for source in data["sources"]:
                st.write("- " + source)`,
      codeSize: 8.5,
      takeaway: "The page shows; the API thinks.",
    },
    {
      kind: "explainer",
      title: "Running It on Your Machine",
      demo: M + "README.md",
      split: [1, 1.2],
      what: "Two terminals: start the API first, then the page. Try the API on its own at /docs before you open the page.",
      flow: [
        { icon: "FaServer", label: "uvicorn" },
        { icon: "FaDesktop", label: "streamlit" },
        { icon: "FaGlobe", label: "Browser" },
      ],
      why: [
        "--reload restarts the API when you save.",
        "Key from the repo's .env, as in every demo.",
      ],
      exampleTitle: "Two terminals",
      trace:
`# terminal 1
uvicorn backend:app --reload --port 8000
#   http://localhost:8000/docs

# terminal 2
streamlit run frontend.py
#   http://localhost:8501

POST /ask {"question": "Can I return a keyboard
           after 9 days?"}
-> {"answer": "Yes, you can return a keyboard within
    10 days of delivery.", "sources": [...]}`,
      takeaway: "Test the API first, then the page.",
    },
    {
      kind: "explainer",
      title: "One Image per Service",
      demo: M + "backend.Dockerfile",
      split: [1, 1.25],
      what: "A Docker image packs Python, the packages and our code into one box that runs the same on any machine.",
      why: [
        "Packages first: code changes rebuild fast.",
        "The free model is downloaded at build time.",
        "The API key is NOT in the image.",
      ],
      exampleTitle: "backend.Dockerfile",
      code:
`FROM python:3.12-slim
WORKDIR /app

COPY requirements-backend.txt .
RUN pip install --no-cache-dir -r requirements-backend.txt

# Download the free embedding model into the image
ENV FASTEMBED_CACHE_PATH=/app/models
RUN python -c "from fastembed import TextEmbedding; \\
    TextEmbedding('sentence-transformers/all-MiniLM-L6-v2', \\
                  cache_dir='/app/models')"

COPY shop_rag.py backend.py shop_policies.txt ./
EXPOSE 8000
CMD ["uvicorn", "backend:app", "--host", "0.0.0.0", "--port", "8000"]`,
      codeSize: 8,
      terms: "Images: back end **465 MB**, front end **574 MB**.",
      takeaway: "Same box on every machine.",
    },
    {
      kind: "explainer",
      title: "Two Containers Together",
      demo: M + "docker-compose.yml",
      split: [1, 1.25],
      what: "Docker Compose starts both containers with one command. The page waits until the API says it is healthy.",
      why: [
        "env_file passes the key at run time.",
        "Containers find each other by name: backend:8000.",
        "depends_on + healthcheck = start in the right order.",
      ],
      exampleTitle: "docker-compose.yml",
      code:
`services:
  backend:
    build: { context: ., dockerfile: backend.Dockerfile }
    env_file: ../../../.env      # never copied into the image
    ports: ["8000:8000"]
    healthcheck:                 # calls /health every 10 s
      test: ["CMD", "python", "-c", "...urlopen('.../health')"]

  frontend:
    build: { context: ., dockerfile: frontend.Dockerfile }
    environment:
      BACKEND_URL: http://backend:8000
    ports: ["8501:8501"]
    depends_on:
      backend: { condition: service_healthy }`,
      codeSize: 8,
      terms: "Run: **docker compose up --build**, open http://localhost:8501; stop: **docker compose down**.",
      takeaway: "One command starts the whole app.",
    },
    {
      kind: "explainer",
      title: "Putting It Online",
      demo: M + "README.md",
      split: [1, 1.5],
      what: "The same containers run anywhere Docker runs. Pick by how much you want to manage yourself.",
      whyTitle: "Remember",
      why: [
        "Keep the key in the platform's secrets.",
        "Watch costs: every question is an LLM call.",
      ],
      exampleTitle: null,
      right: [
        { type: "table", size: 9.5, widths: [1.6, 2.4, 2.0], head: ["Option", "What you do", "Good for"], rows: [
          ["A cloud VM (EC2, Azure VM, GCP)", "Install Docker, copy the folder and a .env, docker compose up -d, open port 8501", "Full control, one small app"],
          ["A container service (Cloud Run, App Runner, Container Apps)", "Push each image, set the key as a secret, set BACKEND_URL", "Scales up and down for you"],
          ["Hugging Face Spaces / Streamlit Cloud", "One app: RAG code and page in one process", "A quick demo to share"],
        ] },
      ],
      takeaway: "Build once, run anywhere.",
    },
    {
      kind: "explainer",
      title: "Exercise: The Library App",
      demo: M + "README.md   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Build the same app for the WorldReads Library.",
      whyTitle: "Your problems",
      why: [
        "1. shop_rag.py → answer from library_rules.txt.",
        "2. Add GET /branches to the back end.",
        "3. Show the branches in the Streamlit sidebar.",
        "4. Run both with docker compose up --build.",
      ],
      exampleTitle: "Try with",
      trace:
`GET /branches
-> London, New York and Tokyo,
   with their opening hours

POST /ask {"question": "Can a child card
           borrow 3 books?"}
-> No - child members can borrow up to 2.`,
      takeaway: "Try it yourself first – the README has the details.",
    },
    {
      kind: "summary",
      title: "Session 7 Summary",
      subtitle: "What you built",
      built: [
        { tag: "brain", title: "shop_rag.py", text: "RAG as one function, free embeddings" },
        { tag: "api", title: "backend.py", text: "FastAPI: /health and /ask" },
        { tag: "page", title: "frontend.py", text: "A Streamlit chat with sources" },
        { tag: "docker", title: "Two images", text: "One Dockerfile per service" },
        { tag: "compose", title: "docker-compose.yml", text: "Both containers, health-checked" },
      ],
      takeaways: [
        "Split an app into page, API and brain",
        "A health check lets others know you are up",
        "Keys go in at run time, never into the image",
        "Compose starts everything in the right order",
        "The same containers run on any cloud",
      ],
      next: "Session 8: Securing LLM Applications",
    },
  ],
};

// Big, dark text for the projector (see big_text.js). Delete this line to go back to the normal size.
module.exports = require("../big_text").bigText(module.exports);
