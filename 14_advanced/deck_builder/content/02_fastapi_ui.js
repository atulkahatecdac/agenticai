const ST = "02_streamlit_fastapi/";
const GR = "02_gradio_fastapi/";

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
        "FastAPI: endpoints, Pydantic, LLM calls",
        "FastAPI with asyncio",
        "Streaming with Server-Sent Events",
        "Streamlit apps and chat history",
        "Gradio apps and sharing them",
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
      demo: "02_gradio_fastapi/main.py  ·  uvicorn main:app --reload",
      what: "FastAPI turns a Python function into a web address. Then any program that speaks HTTP can use your LLM or agent.",
      flow: [
        { icon: "FaLaptop", label: "Client" },
        { icon: "FaServer", label: "FastAPI" },
        { icon: "FaRobot", label: "Agent / LLM" },
      ],
      why: [
        "Other apps can call your Python code.",
        "Checks every request for you (Pydantic).",
        "Free, clickable docs at /docs.",
      ],
      exampleTitle: "The smallest app",
      code:
`from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def home():
    return {"message": "Hello FastAPI!"}

# pip install fastapi uvicorn
# uvicorn main:app --reload
# http://127.0.0.1:8000/docs  - interactive docs`,
      takeaway: "A decorator turns a function into an API endpoint.",
    },
    {
      kind: "explainer",
      title: "Accepting Input and Calling an LLM",
      demo: "02_gradio_fastapi/backend.py",
      split: [1, 1.2],
      what: "A small Pydantic class describes the JSON you expect. FastAPI checks each request against it before your code runs.",
      flow: [
        { icon: "FaFileCode", label: "JSON in" },
        { icon: "FaCircleCheck", label: "Checked" },
        { icon: "FaRobot", label: "LLM call" },
      ],
      why: [
        "No hand-written checks.",
        "Missing or wrong field → error 422.",
        "The LLM is never called with bad input.",
      ],
      exampleTitle: "backend.py – POST /chat",
      code:
`class ChatRequest(BaseModel):
    message: str

@app.post("/chat")
def chat(request: ChatRequest):
    response = client.responses.create(
        model="gpt-4o-mini",
        input=request.message)
    return {"reply": response.output_text}

# test body in /docs:
# {"message": "What is FastAPI used for?"}`,
      takeaway: "Describe the input once; FastAPI checks every request.",
    },
    {
      kind: "explainer",
      title: "FastAPI with asyncio",
      demo: "02_gradio_fastapi/main.py",
      split: [1, 1.3],
      what: "One request, three LLM questions about the same text – asked at the same time. You wait only as long as the slowest.",
      flow: [
        { icon: "FaFileLines", label: "Some text" },
        { icon: "FaLayerGroup", label: "3 calls at once" },
        { icon: "FaListCheck", label: "3 answers" },
      ],
      whyTitle: "Try it",
      why: [
        "uvicorn main:app --reload",
        "/docs → POST /analyze → Try it out.",
        "Paste: \"Python is easy to learn...\"",
      ],
      exampleTitle: "main.py",
      code:
`client = AsyncOpenAI()

async def ask(prompt):
    r = await client.responses.create(
        model="gpt-4o-mini", input=prompt)
    return r.output_text

@app.post("/analyze")
async def analyze(text: str):
    summary, keywords, sentiment = await asyncio.gather(
        ask("Summarize: " + text),
        ask("Extract five keywords: " + text),
        ask("Determine sentiment: " + text))
    return {"summary": summary, "keywords": keywords,
            "sentiment": sentiment}`,
      takeaway: "async def + gather(): several LLM calls, one wait.",
    },
    {
      kind: "explainer",
      title: "Streaming the Answer",
      demo: "Concept",
      split: [1, 1.2],
      what: "Instead of waiting for the whole answer, send each piece to the browser as soon as the LLM writes it.",
      flow: [
        { icon: "FaRobot", label: "LLM writes" },
        { icon: "FaTowerBroadcast", label: "Send each piece" },
        { icon: "FaEye", label: "User reads" },
      ],
      why: [
        "Feels much faster – reading starts at once.",
        "Made for chat and long answers.",
        "One plain HTTP connection, server → browser.",
      ],
      exampleTitle: "The code",
      code:
`client = AsyncOpenAI()

async def stream_llm(prompt):
    stream = await client.responses.create(
        model="gpt-5", input=prompt, stream=True)
    async for event in stream:
        if event.type == "response.output_text.delta":
            yield f"data: {event.delta}\\n\\n"`,
      terms: "This is **Server-Sent Events (SSE)**. **yield** sends one piece and carries on; return would stop after the first.",
      takeaway: "Send words as they come, not all at the end.",
    },

    // ---------------------------------------------------------------- Streamlit
    {
      kind: "explainer",
      title: "Streamlit",
      demo: "02_streamlit_fastapi/frontend.py  ·  streamlit run frontend.py",
      split: [1, 1.15],
      what: "Streamlit builds a web page from plain Python – no HTML, CSS or JavaScript. Great for demos and prototypes.",
      flow: [
        { icon: "FaPython", label: "app.py" },
        { icon: "FaPlay", label: "streamlit run" },
        { icon: "FaWindowMaximize", label: "Web page" },
      ],
      whyTitle: "Good to know",
      why: [
        "Text boxes, buttons, chat, tables – one line each.",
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
    if not question.strip():
        st.warning("Please enter a question.")
    else:
        with st.spinner("Generating answer..."):
            r = client.responses.create(
                model="gpt-4.1-mini", input=question)
        st.markdown(r.output_text)`,
      takeaway: "A web page from a Python script.",
    },
    {
      kind: "explainer",
      title: "A Streamlit Chat with History",
      demo: "03_llm_examples/03_5_ollama_chatbot_streamlit.py",
      split: [1, 1.3],
      what: "Streamlit forgets everything on each re-run – except st.session_state. Keep the messages there and redraw them each time.",
      flow: [
        { icon: "FaDatabase", label: "Saved messages" },
        { icon: "FaComments", label: "Redraw them" },
        { icon: "FaComment", label: "Add the new one" },
      ],
      whyTitle: "Three pieces",
      why: [
        "**st.session_state** – survives re-runs.",
        "**st.chat_input** – the chat box at the bottom.",
        "**st.chat_message** – one bubble per message.",
      ],
      exampleTitle: "app.py",
      code:
`if "messages" not in st.session_state:
    st.session_state.messages = []

for m in st.session_state.messages:        # redraw
    with st.chat_message(m["role"]):
        st.markdown(m["content"])

if question := st.chat_input("Ask a question"):
    st.session_state.messages.append(
        {"role": "user", "content": question})
    st.chat_message("user").markdown(question)
    answer = client.responses.create(
        model="gpt-4.1-mini", input=question).output_text
    st.session_state.messages.append(
        {"role": "assistant", "content": answer})
    st.chat_message("assistant").markdown(answer)`,
      codeSize: 8.5,
      terms: "This sends only the latest question. For memory, send the whole list.",
    },

    // ---------------------------------------------------------------- Gradio
    {
      kind: "explainer",
      title: "Gradio",
      demo: "02_gradio_fastapi/frontend.py  (pip install -r 02_gradio_fastapi/requirements.txt)",
      split: [1, 1.25],
      what: "Gradio wraps a Python function in a web page: text, chat, images, audio and files.",
      flow: [
        { icon: "FaCode", label: "A function" },
        { icon: "FaWandMagicSparkles", label: "gr.Interface" },
        { icon: "FaWindowMaximize", label: "A web form" },
      ],
      whyTitle: "Two ready-made pages",
      why: [
        "**gr.Interface** – one function, one form.",
        "**gr.ChatInterface** – a full chat page.",
        "Not in the repo-wide requirements – use this demo's own.",
      ],
      exampleTitle: "Both, in a few lines",
      code:
`def answer_question(question):
    return client.responses.create(
        model="gpt-4.1-mini", input=question).output_text

gr.Interface(fn=answer_question,
    inputs=gr.Textbox(label="Ask", lines=3),
    outputs=gr.Textbox(label="Answer"),
    title="AI Helpdesk Assistant").launch()

def chat(message, history):
    return answer_question(message)

gr.ChatInterface(fn=chat,
    title="AI Helpdesk Assistant").launch()`,
      takeaway: "Give Gradio a function; get a web page.",
    },
    {
      kind: "explainer",
      title: "Sharing a Gradio Demo",
      demo: "Concept",
      what: "Let people try your app in a browser without installing Python.",
      flow: [
        { icon: "FaLink", label: "share=True" },
        { icon: "FaCloud", label: "HF Spaces" },
      ],
      whyTitle: "Two ways",
      why: [
        "**demo.launch(share=True)** – a public link while your app runs.",
        "**Hugging Face Spaces** – free hosting that stays up.",
        "Good for showing work and collecting feedback.",
      ],
      exampleTitle: "Put it on Hugging Face Spaces",
      trace:
`1. huggingface.co -> Spaces -> New space
   -> SDK: Gradio
2. git clone https://huggingface.co/
     spaces/<user>/<space>
3. add app.py (and requirements.txt)
4. git add . ; git commit -m "Initial app"
   git push
5. it builds and goes live in a minute`,
      takeaway: "One flag for a quick link; Spaces for a lasting one.",
    },
    {
      kind: "explainer",
      title: "Front End + Back End",
      demo: "02_streamlit_fastapi/backend.py + frontend.py  ·  02_gradio_fastapi/backend.py + frontend.py",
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
      exampleTitle: "Run either version",
      code:
`cd 14_advanced/02_streamlit_fastapi
uvicorn backend:app --reload     # terminal 1
streamlit run frontend.py        # terminal 2

cd 14_advanced/02_gradio_fastapi
uvicorn backend:app --reload     # terminal 1
python frontend.py               # terminal 2`,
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
    {
      kind: "summary",
      title: "Module 02 Summary",
      subtitle: "What you built",
      built: [
        { tag: "API", title: "An LLM behind FastAPI", text: "Pydantic request models, auto-generated /docs" },
        { tag: "async", title: "Concurrent endpoint", text: "Summary, keywords and sentiment in one gather()" },
        { tag: "SSE", title: "Streaming", text: "Tokens yielded to the client as they arrive" },
        { tag: "UI", title: "Two front ends", text: "Streamlit and Gradio calling the same back end" },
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
