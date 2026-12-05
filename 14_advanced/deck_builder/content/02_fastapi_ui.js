const S = "02_shop_app/";

module.exports = {
  section: "Module 02 – FastAPI, Streamlit and Gradio",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 02",
      title: "FastAPI, Streamlit and Gradio for AI Apps",
      subtitle: "Expose an LLM or agent as a REST API, stream its output, and put a web front end on it",
      goals: [
        { icon: "FaServer", title: "Understand REST APIs", text: "methods, status codes and the request/response lifecycle" },
        { icon: "FaBolt", title: "Serve LLM calls with FastAPI", text: "Pydantic models, async endpoints, SSE streaming" },
        { icon: "FaWindowMaximize", title: "Build quick front ends", text: "Streamlit and Gradio, with chat history" },
        { icon: "FaLayerGroup", title: "Wire front end to back end", text: "a UI calling a FastAPI service over HTTP" },
      ],
      agenda: [
        "REST API fundamentals",
        "FastAPI: endpoints, Pydantic, status codes",
        "FastAPI with asyncio; streaming with SSE; file uploads",
        "Streamlit: a streaming chat",
        "Gradio: components, sharing, Hugging Face Spaces",
        "Streamlit / Gradio front end + FastAPI back end",
        "From one file to a production layout: routers, dependencies, uploads",
        "Streamlit caching",
      ],
    },
    { kind: "image", full: true, src: "agentic_app_architecture.png", alt: "Agentic AI app: Streamlit + FastAPI + LangChain architecture" },
    { kind: "image", full: true, src: "agentic_app_code_files.png", alt: "Agentic AI app: Streamlit + FastAPI + LangChain – code and files" },
    {
      kind: "explainer",
      title: "The Agentic App – Runnable Code",
      demo: "02_frontend_backend_agent/  ·  uvicorn backend:app --reload  ·  streamlit run frontend.py",
      what: "The picture you just saw, as three small files you can run and change: a web page, an API, and the AI.",
      flow: [
        { icon: "FaWindowMaximize", label: "frontend.py" },
        { icon: "FaServer", label: "backend.py" },
        { icon: "FaRobot", label: "agent.py" },
      ],
      whyTitle: "What each file does",
      why: [
        "**frontend.py** – Streamlit: a text box and a Run button.",
        "**backend.py** – FastAPI: POST /ask, calls run_agent().",
        "**agent.py** – one ChatOpenAI(gpt-4o-mini) call.",
      ],
      exampleTitle: "Run it (two terminals)",
      code:
`cd 14_advanced/02_frontend_backend_agent

# terminal 1 - the API + agent
uvicorn backend:app --reload --port 8000

# terminal 2 - the UI
streamlit run frontend.py

# open http://localhost:8501  (API alone: /docs)`,
      terms: "Later, add tools or memory in agent.py without touching the other two files.",
      takeaway: "Page, API and AI in separate files – change one at a time.",
    },
    {
      kind: "explainer",
      title: "REST APIs: How Agents Reach Everything",
      demo: "Concept",
      split: [1, 1.1],
      what: "A REST API is a standard way for programs to talk over HTTP: send a request to a web address, get JSON back.",
      flow: [
        { icon: "FaRobot", label: "Agent" },
        { icon: "FaArrowRightArrowLeft", label: "HTTP request" },
        { icon: "FaServer", label: "Server → JSON" },
      ],
      whyTitle: "Agents use REST to",
      why: [
        "Call LLMs (OpenAI, Anthropic, Gemini).",
        "Read databases, run web searches.",
        "Send emails, reach business systems.",
      ],
      exampleTitle: "Five methods",
      right: [
        { type: "table", size: 10.5, widths: [0.9, 1.6, 2.1], head: ["Method", "Does", "Example"], rows: [
          ["GET", "Read", "GET /patients/1001"],
          ["POST", "Create", "POST /appointments"],
          ["PUT", "Replace", "PUT /patients/1001"],
          ["PATCH", "Change a part", "Change a phone number"],
          ["DELETE", "Remove", "DELETE /appointments/25"],
        ] },
      ],
      takeaway: "Request to an address, JSON back – that's REST.",
    },
    {
      kind: "explainer",
      title: "REST Calls Inside an Agent",
      demo: "Concept",
      what: "One question from a user can turn into several API calls before the agent answers.",
      flow: [
        { icon: "FaUser", label: "One question" },
        { icon: "FaArrowsSplitUpAndLeft", label: "Several calls" },
        { icon: "FaComment", label: "One answer" },
      ],
      why: [
        "The agent gathers facts from different systems.",
        "Each system has its own API.",
        "The LLM combines the results into one reply.",
      ],
      exampleTitle: "\"Has my claim for last week's visit gone through?\"",
      trace:
`GET  /patients/1001          who is asking
GET  /treatments?patient=1001 last week's visit
POST /claims/status           check the claim
POST /notifications/email     send a copy
-> "Yes, approved on Monday. Details emailed."`,
      takeaway: "One question in, many API calls, one answer out.",
    },
    {
      kind: "explainer",
      title: "FastAPI",
      demo: "Concept",
      what: "FastAPI turns a Python function into a web address. Then any program that speaks HTTP can use your LLM or agent.",
      flow: [
        { icon: "FaLaptop", label: "Client" },
        { icon: "FaServer", label: "FastAPI" },
        { icon: "FaRobot", label: "Agent / LLM" },
      ],
      why: [
        "Other apps can call your Python code.",
        "Checks every request for you (Pydantic).",
        "Free, clickable docs at /docs (Swagger UI).",
      ],
      exampleTitle: "The smallest app",
      code:
`from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def home():
    return {"message": "Hello FastAPI!"}

# uvicorn main:app --reload     <- Uvicorn runs it
# http://127.0.0.1:8000/docs    <- try it in the browser`,
      takeaway: "A decorator turns a function into an API endpoint.",
    },
    {
      kind: "explainer",
      title: "Our First LLM Endpoint",
      demo: S + "backend.py  ·  uvicorn backend:app --reload  ·  /docs",
      split: [1, 1.25],
      what: "Pydantic classes describe the JSON that comes in and goes out. FastAPI checks every request before your code runs.",
      flow: [
        { icon: "FaFileCode", label: "JSON in" },
        { icon: "FaCircleCheck", label: "Checked" },
        { icon: "FaRobot", label: "LLM call" },
      ],
      why: [
        "Empty message → **422**, the LLM is never called.",
        "async def: the server serves others while the LLM thinks.",
        "response_model documents the answer in /docs.",
      ],
      exampleTitle: "backend.py – POST /chat",
      code:
`class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)

class ChatReply(BaseModel):
    reply: str

@app.post("/chat", response_model=ChatReply)
async def chat(request: ChatRequest):
    response = await client.responses.create(
        model="gpt-4o-mini", instructions=PERSONA,
        input=request.message)
    return ChatReply(reply=response.output_text)

# {"message": "Can I return a mouse?"} ->
# {"reply": "Yes, you can return a mouse within
#   7 days of delivery for a refund..."}`,
      codeSize: 8.5,
      takeaway: "Describe the input once; FastAPI checks every request.",
    },
    {
      kind: "explainer",
      title: "Status Codes: What Went Wrong?",
      demo: S + "backend.py",
      split: [1, 1.3],
      what: "Every HTTP reply carries a number. Clients – and your front end – read it before the body.",
      whyTitle: "Our runs",
      why: [
        "POST /chat with a question → **200**.",
        "POST /chat with \"\" → **422** (Pydantic said no).",
        "POST /summarize with a PDF → **400** (our own check).",
      ],
      exampleTitle: "The ones you'll meet",
      right: [
        { type: "table", size: 10, widths: [0.8, 1.6, 2.6], head: ["Code", "Means", "In our app"], rows: [
          ["200", "OK", "The answer is in the body"],
          ["400", "Bad request", "raise HTTPException(400, ...)"],
          ["401", "Not logged in", "No or wrong API key (module 11)"],
          ["404", "Not found", "A wrong address"],
          ["422", "Invalid data", "Pydantic rejected the JSON"],
          ["500", "Server error", "Our code crashed"],
        ] },
      ],
      takeaway: "Read the status code first, then the body.",
    },
    {
      kind: "explainer",
      title: "FastAPI with asyncio",
      demo: S + "backend.py  ·  POST /analyze",
      split: [1, 1.3],
      what: "One request, three LLM questions about the same review – asked at the same time. You wait only as long as the slowest.",
      flow: [
        { icon: "FaFileLines", label: "A review" },
        { icon: "FaLayerGroup", label: "3 calls at once" },
        { icon: "FaListCheck", label: "3 answers" },
      ],
      whyTitle: "Our run",
      why: [
        "\"The mouse arrived fast but stopped clicking after a week. Disappointed.\"",
        "→ keywords: mouse, stopped, disappointed",
        "→ sentiment: Negative",
      ],
      exampleTitle: "backend.py – POST /analyze",
      code:
`client = AsyncOpenAI()

async def ask(prompt):
    response = await client.responses.create(
        model="gpt-4o-mini", input=prompt)
    return response.output_text

@app.post("/analyze")
async def analyze(request: ChatRequest):
    summary, keywords, sentiment = await asyncio.gather(
        ask("Summarise in one sentence: " + request.message),
        ask("List three keywords: " + request.message),
        ask("One word - positive, negative or neutral: "
            + request.message))
    return {"summary": summary, "keywords": keywords,
            "sentiment": sentiment}`,
      codeSize: 8.5,
      takeaway: "async def + gather(): several LLM calls, one wait.",
    },
    {
      kind: "explainer",
      title: "Streaming the Answer",
      demo: S + "backend.py  ·  POST /chat/stream",
      split: [1, 1.25],
      what: "Instead of waiting for the whole answer, send each piece to the browser as soon as the LLM writes it.",
      flow: [
        { icon: "FaRobot", label: "LLM writes" },
        { icon: "FaTowerBroadcast", label: "Send each piece" },
        { icon: "FaEye", label: "User reads" },
      ],
      why: [
        "Feels much faster – reading starts at once.",
        "One plain HTTP connection, server → browser.",
        "json.dumps keeps line breaks inside a piece safe.",
      ],
      exampleTitle: "backend.py – POST /chat/stream",
      code:
`@app.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    async def events():
        stream = await client.responses.create(
            model="gpt-4o-mini", instructions=PERSONA,
            input=request.message, stream=True)
        async for event in stream:
            if event.type == "response.output_text.delta":
                yield f"data: {json.dumps(event.delta)}\\n\\n"
        yield "data: [DONE]\\n\\n"
    return StreamingResponse(events(),
                             media_type="text/event-stream")
# data: "Yes"   data: ","   data: " we"  ...`,
      codeSize: 8.5,
      terms: "This is **Server-Sent Events (SSE)**. **yield** sends one piece and carries on; return would stop after the first.",
      takeaway: "Send words as they come, not all at the end.",
    },
    {
      kind: "explainer",
      title: "Uploading a File",
      demo: S + "backend.py  ·  POST /summarize",
      split: [1, 1.25],
      what: "UploadFile receives a file sent from a form or another program. Check it, read it, hand the text to the LLM – the start of every document pipeline.",
      flow: [
        { icon: "FaUpload", label: "Upload .txt" },
        { icon: "FaShieldHalved", label: "Check type" },
        { icon: "FaListUl", label: "3-point summary" },
      ],
      why: [
        "Wrong type → 400 with a clear message.",
        "Read only what you need (here 8,000 characters).",
        "PDFs, size limits: see 02_fastapi_production.",
      ],
      exampleTitle: "backend.py – POST /summarize",
      code:
`@app.post("/summarize")
async def summarize(file: UploadFile):
    if not file.filename.endswith(".txt"):
        raise HTTPException(status_code=400,
                            detail="Please upload a .txt file")
    text = (await file.read()).decode("utf-8")
    summary = await ask("Summarise this document in "
                        "3 bullet points:\\n" + text[:8000])
    return {"filename": file.filename,
            "characters": len(text), "summary": summary}

# shop_policies.txt -> 1834 characters,
#   "- Delivery & Order Tracking: ...", "- Returns ..."`,
      codeSize: 8.5,
      takeaway: "Check the file before you spend tokens on it.",
    },

    // ---------------------------------------------------------------- Streamlit
    {
      kind: "explainer",
      title: "Streamlit",
      demo: "Concept",
      split: [1, 1.15],
      what: "Streamlit builds a web page from plain Python – no HTML, CSS or JavaScript. Great for demos and prototypes.",
      flow: [
        { icon: "FaPython", label: "app.py" },
        { icon: "FaPlay", label: "streamlit run" },
        { icon: "FaWindowMaximize", label: "Web page" },
      ],
      whyTitle: "Good to know",
      why: [
        "Layout: columns, tabs, a sidebar. Widgets: one line each.",
        "The whole script re-runs on every click.",
        "Keep anything that must survive in st.session_state.",
      ],
      exampleTitle: "app.py – ask an LLM",
      code:
`import streamlit as st
from openai import OpenAI

client = OpenAI()
st.title("AI Helpdesk Assistant")
question = st.text_input("Enter your question")

if st.button("Ask"):
    with st.spinner("Generating answer..."):
        r = client.responses.create(
            model="gpt-4o-mini", input=question)
    st.markdown(r.output_text)`,
      terms: "**st.cache_data** / **st.cache_resource** stop repeat work across re-runs – see \"Streamlit Caching\" later.",
      takeaway: "A web page from a Python script.",
    },
    {
      kind: "explainer",
      title: "A Streaming Chat in Streamlit",
      demo: "streamlit run " + S + "streamlit_chat.py   (backend running)",
      split: [1, 1.3],
      what: "The chat lives in st.session_state, so it survives re-runs. The reply streams in from /chat/stream and appears word by word.",
      flow: [
        { icon: "FaDatabase", label: "Saved messages" },
        { icon: "FaComments", label: "Redraw them" },
        { icon: "FaTowerBroadcast", label: "Stream the reply" },
      ],
      whyTitle: "Three pieces",
      why: [
        "**st.session_state** – survives re-runs.",
        "**st.chat_input / st.chat_message** – the chat UI.",
        "**write_stream** – draws pieces as they arrive.",
      ],
      exampleTitle: "streamlit_chat.py (the core)",
      code:
`def stream_reply(question):
    with requests.post(f"{BACKEND}/chat/stream",
            json={"message": question}, stream=True) as r:
        for line in r.iter_lines(decode_unicode=True):
            if line.startswith("data: ") and line != "data: [DONE]":
                yield json.loads(line[len("data: "):])

if question := st.chat_input("Ask about orders..."):
    st.session_state.messages.append(
        {"role": "user", "content": question})
    st.chat_message("user").markdown(question)
    answer = st.chat_message("assistant").write_stream(
        stream_reply(question))
    st.session_state.messages.append(
        {"role": "assistant", "content": answer})`,
      codeSize: 8,
      terms: "Our run: \"Do you deliver on Sundays?\" → \"No, we do not deliver on Sundays. Deliveries are made from Monday to Saturday...\"",
    },

    // ---------------------------------------------------------------- Gradio
    {
      kind: "explainer",
      title: "Gradio",
      demo: "python " + S + "gradio_demo.py   (uv pip install -r " + S + "requirements.txt)",
      split: [1, 1.25],
      what: "Gradio wraps a Python function in a web page. Each input and output is a component: text, file, image, Markdown, chat.",
      flow: [
        { icon: "FaCode", label: "A function" },
        { icon: "FaWandMagicSparkles", label: "gr.Interface" },
        { icon: "FaWindowMaximize", label: "A web form" },
      ],
      whyTitle: "Our demo",
      why: [
        "Inputs: a question, a .txt file, a photo.",
        "Output: Markdown – headings and bullets show nicely.",
        "No back end: it calls the LLM itself.",
      ],
      exampleTitle: "gradio_demo.py (the page)",
      code:
`def ask_shop_assistant(question, document, photo):
    ...   # add the file's text and the photo, call the LLM
    return response.output_text

demo = gr.Interface(
    fn=ask_shop_assistant,
    inputs=[gr.Textbox(label="Question", lines=2),
            gr.File(label="Policy or manual (.txt)",
                    file_types=[".txt"], type="filepath"),
            gr.Image(label="Photo of the product",
                     type="filepath")],
    outputs=gr.Markdown(label="Answer"),
    title="Shop assistant")
demo.launch()`,
      codeSize: 8.5,
      terms: "**gr.ChatInterface(fn=chat)** gives a full chat page in one line.",
      takeaway: "Give Gradio a function; get a web page.",
    },
    {
      kind: "explainer",
      title: "Sharing a Gradio Demo",
      demo: S + "README.md   (Hugging Face Spaces steps)",
      what: "Let people try your app in a browser without installing Python.",
      flow: [
        { icon: "FaLink", label: "share=True" },
        { icon: "FaCloud", label: "HF Spaces" },
      ],
      whyTitle: "Two ways",
      why: [
        "**demo.launch(share=True)** – a public link for 72 hours, while your app runs.",
        "**Hugging Face Spaces** – free hosting that stays up.",
        "The API key goes in the Space's secrets, never in the code.",
      ],
      exampleTitle: "Put gradio_demo.py on Hugging Face Spaces",
      trace:
`1. huggingface.co -> New Space -> SDK: Gradio
2. Settings -> Variables and secrets
   -> New secret: OPENAI_API_KEY
3. Upload gradio_demo.py renamed to app.py,
   and requirements.txt (gradio, openai,
   python-dotenv)
4. It builds and goes live in a few minutes:
   huggingface.co/spaces/<you>/<space>`,
      takeaway: "One flag for a quick link; Spaces for a lasting one.",
    },
    {
      kind: "explainer",
      title: "Front End + Back End",
      demo: S + "gradio_frontend.py + backend.py   (two terminals)",
      split: [1, 1.2],
      what: "The common shape: a thin web page that calls a FastAPI service, which does the real work.",
      flow: [
        { icon: "FaWindowMaximize", label: "Streamlit / Gradio" },
        { icon: "FaArrowRightArrowLeft", label: "HTTP + JSON" },
        { icon: "FaServer", label: "FastAPI + LLM" },
      ],
      why: [
        "Swap the page without touching the logic.",
        "Other apps can call the same API.",
        "The API key stays on the server.",
      ],
      exampleTitle: "gradio_frontend.py – two tabs, two endpoints",
      code:
`def chat(message):
    r = requests.post(f"{BACKEND}/chat",
                      json={"message": message})
    return r.json()["reply"]

def summarize(path):
    with open(path, "rb") as f:
        r = requests.post(f"{BACKEND}/summarize",
                          files={"file": f})
    ...

demo = gr.TabbedInterface([chat_tab, file_tab],
                          ["Chat", "Summarise a file"])

# uvicorn backend:app --reload    # terminal 1
# python gradio_frontend.py       # terminal 2`,
      codeSize: 8.5,
      takeaway: "Keep the page thin; put the logic in the API.",
    },
    {
      kind: "explainer",
      title: "Streamlit or Gradio?",
      demo: "Concept",
      split: [1, 1.45],
      what: "Both are quick. Streamlit is better for dashboards; Gradio is better for AI demos and chat.",
      whyTitle: "Pick by asking",
      why: [
        "Charts, tables, a business app? → **Streamlit**",
        "A model demo, chat, image or audio? → **Gradio**",
        "Not sure? Either works for a chat bot.",
      ],
      exampleTitle: "Side by side",
      right: [
        { type: "table", size: 10, widths: [1.4, 1.65, 1.65], head: ["", "Streamlit", "Gradio"], rows: [
          ["Made for", "Data apps, dashboards", "AI demos, chat"],
          ["Learning", "Easy", "Very easy"],
          ["Layout", "Very flexible", "Simple, ready-made"],
          ["Chat", "Available", "Excellent, built in"],
          ["Charts", "Excellent", "Basic"],
          ["Hosting", "Streamlit Cloud, Docker", "HF Spaces, Docker"],
        ] },
      ],
      takeaway: "Dashboards: Streamlit. Model demos: Gradio.",
    },
    // Made by hand in PowerPoint: one file vs the app/ folder layout.
    { kind: "image", title: "Routing Concept", src: "fastapi_one_file_vs_routers.png", box: { x: 0.91, y: 0.93, w: 8.19, h: 4.19 } },
    {
      kind: "explainer",
      title: "A Whole API in One File",
      demo: "02_fastapi_production/simple_main.py  ·  uvicorn simple_main:app --reload",
      split: [1, 1.15],
      what: "Before any folders: one file with a chat endpoint that takes JSON, and a summarise endpoint that takes a file.",
      flow: [
        { icon: "FaFileCode", label: "JSON → /chat" },
        { icon: "FaUpload", label: "File → /summarize" },
      ],
      whyTitle: "Three ideas",
      why: [
        "**A Pydantic model** describes the JSON coming in.",
        "**One LLM**, created once, shared by every request.",
        "**UploadFile** receives a file – check type and size first.",
      ],
      exampleTitle: "simple_main.py (condensed)",
      code:
`llm = ChatOpenAI(model="gpt-4o-mini")   # created once
app = FastAPI()

class ChatRequest(BaseModel):
    message: str

@app.post("/chat")
def chat(req: ChatRequest):
    return {"reply": llm.invoke(req.message).content}

@app.post("/summarize")
async def summarize(file: UploadFile):
    text = (await file.read()).decode()
    return {"summary": llm.invoke(text).content}`,
      takeaway: "Start with one file; split it when it grows.",
    },
    {
      kind: "explainer",
      title: "Routers and Dependencies",
      demo: "02_fastapi_production/  ·  uvicorn app.main:app --reload",
      split: [1, 1.3],
      what: "The same API split into files. main.py only plugs in the routers; each router file handles one area.",
      flow: [
        { icon: "FaFile", label: "main.py" },
        { icon: "FaFolderTree", label: "routers/" },
        { icon: "FaPlug", label: "Depends()" },
      ],
      whyTitle: "Two ideas",
      why: [
        "**A router** = one area (/chat, /documents) in its own file.",
        "**Depends(get_llm)** hands every route the same shared LLM.",
        "Each router gets its own section in /docs.",
      ],
      exampleTitle: "The code (condensed)",
      code:
`# app/main.py
app = FastAPI(title="Agent API")
app.include_router(chat.router)        # /chat
app.include_router(documents.router)   # /documents

# app/routers/chat.py
router = APIRouter(prefix="/chat")

@router.post("")
async def chat(req: ChatRequest,
               llm=Depends(get_llm)):
    reply = await llm.ainvoke(req.message)
    return ChatResponse(reply=reply.content)`,
      takeaway: "One file per area; Depends() shares what they need.",
    },
    {
      kind: "explainer",
      title: "Streamlit Caching",
      demo: "02_fastapi_production/frontend.py  ·  streamlit run frontend.py",
      split: [1, 1.3],
      what: "Streamlit re-runs the whole script on every click. Cache anything that is slow or costs money, so it runs once.",
      flow: [
        { icon: "FaComputerMouse", label: "Any click" },
        { icon: "FaRotateRight", label: "Script re-runs" },
        { icon: "FaBoxArchive", label: "From the cache" },
      ],
      whyTitle: "Two decorators",
      why: [
        "**st.cache_resource** – things you create once: clients, models.",
        "**st.cache_data** – results: API replies, LLM answers.",
        "Try it: upload, then click anything – no second LLM bill.",
      ],
      exampleTitle: "frontend.py",
      code:
`@st.cache_resource      # one object, all re-runs
def get_client() -> httpx.Client:
    return httpx.Client(base_url=API, timeout=60)

@st.cache_data(ttl=3600)  # results, keyed by arguments
def summarise(name, data, ctype) -> dict:
    files = {"file": (name, data, ctype)}
    r = get_client().post("/documents/summarize",
                          files=files)
    return r.json()

upload = st.file_uploader("Upload", type=["txt", "pdf"])
if upload:
    st.markdown(summarise(upload.name, upload.getvalue(),
                          upload.type)["summary"])`,
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: A Library API",
      demo: "02_shop_app/exercise_library_api.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. GET /members/{id}/loans from library.db; 404 for an unknown member.", "2. POST /ask with the rules and the member's loans in the prompt.", "3. POST /ask/stream: the same answer as Server-Sent Events.", "4. A Streamlit or Gradio page on top."],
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
      title: "Module 02 Summary",
      subtitle: "What you built",
      built: [
        { tag: "API", title: "The shop's AI back end", text: "/chat, /analyze, /summarize – Pydantic, status codes, /docs" },
        { tag: "SSE", title: "Streaming", text: "/chat/stream, shown word by word in a Streamlit chat" },
        { tag: "UI", title: "Gradio, two ways", text: "A shareable demo (Spaces) and a front end for the API" },
        { tag: "prod", title: "A team-ready service", text: "One file first, then routers, Depends() and file uploads" },
      ],
      takeaways: [
        "REST is how agents reach almost every external system",
        "FastAPI + Pydantic: validated input before any LLM call",
        "Use async endpoints when one request makes several calls",
        "Stream long answers – perceived speed matters",
        "Keep the UI thin; put logic in the back end",
      ],
      next: "Module 03: LLM Fundamentals, Context and Prompt Engineering",
    },
  ],
};
