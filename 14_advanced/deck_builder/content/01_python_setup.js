const ASYNC = "01_basic_test/01_2_sync_vs_async_llm_calls_google.py";

module.exports = {
  section: "Module 01 – Python & AI Dev Environment",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 01",
      title: "Python & AI Dev Environment Setup",
      subtitle: "What an agentic application is made of, and a clean, repeatable Python setup to build one",
      goals: [
        { icon: "FaRobot", title: "Know what an agent is made of", text: "and name the parts of the agentic AI ecosystem" },
        { icon: "FaBoxOpen", title: "Isolate and pin dependencies", text: "venv, pip, requirements.txt and uv" },
        { icon: "FaKey", title: "Keep secrets out of code", text: "API keys in .env, loaded with python-dotenv" },
        { icon: "FaBolt", title: "Make concurrent LLM calls", text: "async, await and asyncio.gather()" },
      ],
      agenda: [
        "The agentic AI ecosystem",
        "Typical agent architecture and Python libraries",
        "Virtual environments",
        "Set up the course repo: Python, VS Code, venv, .env",
        "asyncio for concurrent LLM calls",
      ],
    },
    { kind: "image", src: "agent_trip_workflow.png", alt: "What an agent does: understand, plan, use tools, use memory, collaborate, learn, deliver", demo: "Concept" },
    {
      kind: "explainer",
      title: "The Agentic AI Ecosystem",
      demo: "Concept",
      split: [1, 1.5],
      what: "An agent is built from many parts. Most of them get a module of their own in this course.",
      whyTitle: "The big four",
      why: [
        "A **model** that thinks and writes.",
        "A **framework** that runs the loop.",
        "**Tools** that act on the world.",
        "**Memory** that keeps what matters.",
      ],
      exampleTitle: "The parts, with examples",
      right: [
        { type: "table", size: 9.5, widths: [1.55, 3.2], head: ["Part", "Examples"], rows: [
          ["Models", "GPT-5, Claude, Gemini, Llama"],
          ["Agent frameworks", "OpenAI Agents SDK, LangGraph, CrewAI"],
          ["Tools and APIs", "Weather API, Gmail, SQL, GitHub"],
          ["MCP servers", "Filesystem, PostgreSQL, GitHub, Tavily"],
          ["Agent-to-agent (A2A)", "Agents from different teams talking"],
          ["Memory, vector DBs", "ChromaDB, FAISS, Redis, Pinecone"],
          ["Workflow tools", "n8n, Make, Zapier"],
          ["Observability", "LangSmith, OpenTelemetry"],
        ] },
      ],
      takeaway: "Model + framework + tools + memory = an agent.",
    },
    {
      kind: "explainer",
      title: "How an Agent Works",
      demo: "Concept",
      split: [1, 1.1],
      what: "Python code sits in the middle. It sends the request to an LLM, and calls memory and tools until it can answer.",
      flow: [
        { icon: "FaUser", label: "Request" },
        { icon: "FaRobot", label: "Agent loop" },
        { icon: "FaComment", label: "Answer" },
      ],
      whyTitle: "Inside the loop",
      why: [
        "The **LLM** decides what to do next.",
        "**Memory / RAG** brings in what it needs to know.",
        "**Tools** do things: search, query, send.",
      ],
      exampleTitle: "Popular Python libraries",
      right: [
        { type: "table", size: 10, widths: [1.4, 3.0], head: ["Area", "Libraries"], rows: [
          ["LLM APIs", "OpenAI, Anthropic, Google GenAI"],
          ["Agents", "OpenAI Agents SDK, LangGraph, CrewAI"],
          ["MCP", "MCP Python SDK, FastMCP"],
          ["RAG", "LangChain, LlamaIndex"],
          ["Vector stores", "ChromaDB, Pinecone, FAISS"],
          ["Web APIs", "FastAPI, Flask"],
        ] },
      ],
      takeaway: "An agent = an LLM + tools + memory, in a loop.",
    },

    // ---------------------------------------------------------------- environment
    {
      kind: "explainer",
      title: "Virtual Environments",
      demo: "Terminal: uv venv  ·  .venv\\Scripts\\activate",
      what: "A virtual environment is a private copy of Python for one project, with its own packages and versions.",
      flow: [
        { icon: "FaPython", label: "System Python" },
        { icon: "FaFolder", label: "One .venv per project" },
        { icon: "FaBoxOpen", label: "Its own packages" },
      ],
      why: [
        "Projects stop fighting over package versions.",
        "Upgrading one project can't break another.",
        "Dev, test and deploy use the same versions.",
      ],
      exampleTitle: "Three projects, three .venvs",
      trace:
`Project A/.venv   openai 2.x, requests
Project B/.venv   openai 1.x, flask
Project C/.venv   pandas 2.x, numpy

Each sees only its own packages.`,
      takeaway: "One project, one virtual environment.",
    },
    {
      title: "Set Up the Course Repo – Windows",
      subtitle: "Windows PowerShell, from a blank machine to a running script – uv also fetches Python 3.12",
      demo: "Repo: github.com/atulkahatecdac/agenticai  ·  README.md → Quick start",
      split: [1.12, 1],
      left: [
        { type: "code", caption: "1. Install uv, Git, VS Code – then reopen the terminal", code:
`winget install astral-sh.uv
winget install Git.Git
winget install Microsoft.VisualStudioCode` },
        { type: "code", caption: "2. Get the code and open it", code:
`mkdir C:\\code; cd C:\\code
git clone https://github.com/atulkahatecdac/agenticai.git
cd agenticai
code .` },
        { type: "code", caption: "3. Create .env", code:
`copy .env.example .env
code .env      # fill in OPENAI_API_KEY=sk-...` },
      ],
      right: [
        { type: "code", caption: "4. venv + packages (VS Code terminal: Ctrl+`)", code:
`uv venv --python 3.12 --seed .venv
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
.venv\\Scripts\\activate
uv pip install -r requirements.txt
# deepeval (optional): README → Quick start, step 2
# never run: uv pip sync (removes packages)` },
        { type: "code", caption: "5. Python extension + interpreter", code:
`code --install-extension ms-python.python
Ctrl+Shift+P → Python: Select Interpreter
→ .\\.venv\\Scripts\\python.exe` },
        { type: "code", caption: "6. Test", code:
`python 2_openai_agents/2_1_openai_agent_basic.py` },
      ],
    },
    {
      title: "Set Up the Course Repo – macOS / Linux",
      subtitle: "Terminal (zsh / bash), from a blank machine to a running script – uv also fetches Python 3.12",
      demo: "Repo: github.com/atulkahatecdac/agenticai  ·  README.md → Quick start",
      split: [1.12, 1],
      left: [
        { type: "code", caption: "1. Install uv, Git, VS Code – then reopen the terminal", code:
`brew install uv git                               # macOS
brew install --cask visual-studio-code
curl -LsSf https://astral.sh/uv/install.sh | sh   # Linux
sudo apt install git; sudo snap install code --classic` },
        { type: "code", caption: "2. Get the code and open it", code:
`mkdir -p ~/code && cd ~/code
git clone https://github.com/atulkahatecdac/agenticai.git
cd agenticai
code .` },
        { type: "code", caption: "3. Create .env", code:
`cp .env.example .env
code .env      # fill in OPENAI_API_KEY=sk-...` },
      ],
      right: [
        { type: "code", caption: "4. venv + packages (VS Code terminal: Ctrl+`)", code:
`uv venv --python 3.12 --seed .venv
source .venv/bin/activate
uv pip install -r requirements.txt
# deepeval (optional): README → Quick start, step 2
# never run: uv pip sync (removes packages)` },
        { type: "code", caption: "5. Python extension + interpreter", code:
`code --install-extension ms-python.python
Cmd/Ctrl+Shift+P → Python: Select Interpreter
→ ./.venv/bin/python` },
        { type: "code", caption: "6. Test", code:
`python 2_openai_agents/2_1_openai_agent_basic.py` },
      ],
    },
    {
      title: "Fallback: Set Up with pip",
      subtitle: "If uv is blocked or misbehaves – the same steps with plain Python and pip (slower, same result)",
      demo: "Repo: github.com/atulkahatecdac/agenticai  ·  README.md → Fallback: plain pip",
      split: [1.12, 1],
      left: [
        { type: "code", caption: "1. Install Python, Git, VS Code – then reopen the terminal", code:
`winget install Python.Python.3.12
winget install Git.Git
winget install Microsoft.VisualStudioCode` },
        { type: "code", caption: "2. Get the code and open it", code:
`mkdir C:\\code; cd C:\\code
git clone https://github.com/atulkahatecdac/agenticai.git
cd agenticai
code .` },
        { type: "code", caption: "3. Create .env", code:
`copy .env.example .env
code .env      # fill in OPENAI_API_KEY=sk-...` },
      ],
      right: [
        { type: "code", caption: "4. venv + packages (VS Code terminal: Ctrl+`)", code:
`py -3.12 -m venv .venv
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
.venv\\Scripts\\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
# deepeval (optional): README → Fallback: plain pip` },
        { type: "code", caption: "5. Python extension + interpreter", code:
`code --install-extension ms-python.python
Ctrl+Shift+P → Python: Select Interpreter
→ .\\.venv\\Scripts\\python.exe` },
        { type: "code", caption: "6. Test", code:
`python 2_openai_agents/2_1_openai_agent_basic.py` },
      ],
    },

    {
      kind: "explainer",
      title: "Hello, Agentic AI",
      demo: "01_basic_test/01_1_hello_agentic_ai.py",
      split: [1, 1.25],
      what: "Your first LangChain call – to a model running on your own laptop. No API key needed.",
      flow: [
        { icon: "FaDownload", label: "Install Ollama" },
        { icon: "FaCloudArrowDown", label: "Pull qwen3:8b" },
        { icon: "FaPlay", label: "Run the script" },
      ],
      whyTitle: "Once, in a terminal",
      why: [
        "Windows: winget install Ollama.Ollama",
        "macOS: brew install ollama",
        "Then: ollama pull qwen3:8b",
      ],
      exampleTitle: "01_1_hello_agentic_ai.py",
      code:
`from langchain_ollama import ChatOllama

llm = ChatOllama(model="qwen3:8b", reasoning=False)

response = llm.invoke("Say hello to a student starting "
                      "an Agentic AI course, in one sentence.")

print(response.content)`,
      terms: "**reasoning=False**: qwen3 is a thinking model – this returns just the answer, without its <think> text.",
      takeaway: "One import, one model, one invoke().",
    },

    {
      kind: "explainer",
      title: "Same Code, Any Model",
      demo: "01_basic_test/: 01_1 (Ollama), 01_2 (Google), 01_3 (OpenAI)",
      split: [1, 1.4],
      what: "LangChain hides which company runs the model. Change the line that creates the model; keep everything else.",
      flow: [
        { icon: "FaLaptop", label: "Ollama" },
        { icon: "FaGoogle", label: "Gemini" },
        { icon: "FaBolt", label: "OpenAI" },
      ],
      why: [
        "Try a cheaper or faster model in seconds.",
        "Run locally for free, in the cloud for quality.",
        "Your prompts and chains don't change.",
      ],
      exampleTitle: "The only line that changes",
      code:
`llm = ChatOllama(model="qwen3:8b")
llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash-lite")
llm = ChatOpenAI(model="gpt-4o")

# the same for all three
response = llm.invoke("Say hello to a student starting "
                      "an Agentic AI course.")
print(response.content)`,
      terms: "Packages: **langchain-ollama**, **langchain-google-genai**, **langchain-openai**.",
      takeaway: "Swap the model line; the rest stays the same.",
    },
    {
      kind: "explainer",
      title: "Reading Text from an Image",
      demo: "01_basic_test/01_3_read_image_and_audio_openai.py",
      split: [1, 1.25],
      what: "One message can hold text and a picture. The model reads Hindi, French and Japanese from the image, then translates.",
      left: [
        { type: "image", src: "multilingual_text.png", alt: "The same two sentences about agentic AI in Hindi, French and Japanese" },
        { type: "text", size: 11, color: "slate", text: "Use **gpt-4o**: gpt-4o-mini got the meaning but misread the Hindi letters." },
      ],
      exampleTitle: "The code",
      code:
`vision_llm = ChatOpenAI(model="gpt-4o")
image_b64 = to_base64("multilingual_text.png")

image_message = HumanMessage(content=[
    {"type": "text", "text": "This image has the same "
        "text in three languages. Write out each one "
        "exactly as written, naming the language, "
        "then give one English translation."},
    {"type": "image_url", "image_url":
        {"url": f"data:image/png;base64,{image_b64}"}},
])
print(vision_llm.invoke([image_message]).content)`,
      takeaway: "Text and image travel together in one message.",
    },
    {
      kind: "explainer",
      title: "Reading the Same Text from Audio",
      demo: "01_basic_test/01_3_read_image_and_audio_openai.py  ·  hindi.mp3, french.mp3, japanese.mp3",
      split: [1, 1.35],
      what: "Same pattern, different content block. An audio model listens to each clip, writes it out and translates it.",
      whyTitle: "One block per kind of input",
      why: [
        "Text: {\"type\": \"text\", ...}",
        "Image: {\"type\": \"image_url\", ...}",
        "Audio: {\"type\": \"input_audio\", ...}",
      ],
      exampleTitle: "The code",
      code:
`audio_llm = ChatOpenAI(model="gpt-audio-mini")

for file_name in ["hindi.mp3", "french.mp3", "japanese.mp3"]:
    audio_message = HumanMessage(content=[
        {"type": "text", "text": "Write out exactly what is "
            "said in this audio, in its original language "
            "and script, then give an English translation."},
        {"type": "input_audio", "input_audio":
            {"data": to_base64(file_name), "format": "mp3"}},
    ])
    print(audio_llm.invoke([audio_message]).content)`,
      terms: "**gpt-4o** reads images; **gpt-audio-mini** listens to audio.",
      takeaway: "Change the block and the model; the code stays the same.",
    },

    // ---------------------------------------------------------------- asyncio
    {
      kind: "explainer",
      title: "asyncio: Stop Waiting in Line",
      demo: ASYNC,
      split: [1, 1.15],
      what: "AI apps spend most of their time waiting – for LLMs, web searches, databases. Async code lets many waits happen at the same time.",
      flow: [
        { icon: "FaListOl", label: "One by one: 15 s" },
        { icon: "FaLayerGroup", label: "Together: 5 s" },
      ],
      whyTitle: "Good to know",
      why: [
        "Great for waiting (I/O): calls, files, databases.",
        "Not for heavy maths – that needs processes or threads.",
      ],
      exampleTitle: "Five words to learn",
      right: [
        { type: "table", size: 10.5, widths: [1.5, 3.0], head: ["Word", "Meaning"], rows: [
          ["async def", "A function that can wait without blocking"],
          ["await", "Wait here; let others run meanwhile"],
          ["asyncio.run()", "Start everything"],
          ["asyncio.gather()", "Run several at once, results in order"],
          ["create_task()", "Start one in the background"],
        ] },
      ],
      takeaway: "Waiting? Wait together, not in line.",
    },
    { kind: "image", src: "sync_vs_async_timing.png", alt: "Sync vs async: total time 15 s vs 6 s", demo: ASYNC },
    {
      kind: "explainer",
      title: "Sync vs Async in Code",
      demo: "Concept",
      split: [1, 1],
      left: [
        { type: "text", text: "**One by one – about 15 s**", size: 12.5 },
        { type: "code", code:
`def greet_sync(name):
    print(f"{name}: Hello World")
    time.sleep(5)

greet_sync("Task 1")
greet_sync("Task 2")
greet_sync("Task 3")` },
      ],
      exampleTitle: null,
      right: [
        { type: "text", text: "**Together – about 5 s**", size: 12.5 },
        { type: "code", code:
`async def greet_async(name):
    print(f"{name}: Hello World")
    await asyncio.sleep(5)

async def main():
    await asyncio.gather(greet_async("Task 1"),
        greet_async("Task 2"), greet_async("Task 3"))

asyncio.run(main())` },
      ],
      takeaway: "Three 5-second waits: 15 s in line, 5 s together.",
    },
    {
      kind: "explainer",
      title: "Several LLM Calls at Once",
      demo: ASYNC,
      split: [1, 1.2],
      what: "Five prompts that don't depend on each other don't need to queue. Send them all together with gather().",
      flow: [
        { icon: "FaListUl", label: "5 prompts" },
        { icon: "FaPaperPlane", label: "Sent together" },
        { icon: "FaClock", label: "Time of the slowest" },
      ],
      why: [
        "invoke(): the times add up.",
        "ainvoke() + gather(): time of the slowest one.",
        "gemini-2.5-flash-lite: plain flash hits the free quota.",
      ],
      exampleTitle: "The code",
      code:
`llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash-lite")

# sync - one after another
for prompt in PROMPTS:
    print(llm.invoke(prompt).content)

# async - all at once
results = await asyncio.gather(
    *(llm.ainvoke(p) for p in PROMPTS))`,
      takeaway: "invoke() waits in line; ainvoke() + gather() doesn't.",
    },
    {
      kind: "summary",
      title: "Module 01 Summary",
      subtitle: "What you set up",
      built: [
        { tag: "venv", title: "An isolated environment", text: ".venv and the repo's pinned requirements" },
        { tag: ".env", title: "Secrets handled properly", text: "Keys in .env, template in .env.example" },
        { tag: "async", title: "Concurrent calls", text: "asyncio.gather() for independent LLM requests" },
      ],
      takeaways: [
        "An agent = an LLM + tools + memory, in a loop, toward a goal",
        "One project, one virtual environment",
        "Pin versions; uv pip install -r requirements.txt",
        "Never commit API keys",
        "Use async when the program spends its time waiting",
      ],
      next: "Module 02: FastAPI, Streamlit and Gradio for AI Apps",
    },
  ],
};
