const ASYNC = "01_basic_test/01_3_sync_vs_async_llm_calls.py";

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
        { icon: "FaBoxOpen", title: "Set up a clean project", text: "your own fork; pyenv, venv/conda, pip/uv, VS Code, Jupyter" },
        { icon: "FaKey", title: "Keep secrets out of code", text: ".env + python-dotenv; Git and a .gitignore" },
        { icon: "FaBolt", title: "Make concurrent LLM calls", text: "async, await and asyncio.gather()" },
      ],
      agenda: [
        "The agentic AI ecosystem",
        "Typical agent architecture and Python libraries",
        "Python versions and environments: pyenv, venv, conda, uv",
        "Dependencies: pip and requirements.txt",
        "Your own fork, and setting up the course repo",
        "VS Code, Jupyter Lab and a project structure",
        "API keys with python-dotenv",
        "Git: branches, commits, GitHub and .gitignore",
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
      title: "Python Versions and Environments",
      demo: "Concept",
      split: [1, 1.5],
      what: "Two jobs: pick the Python version, and give each project its own set of packages.",
      flow: [
        { icon: "FaPython", label: "Python version" },
        { icon: "FaFolder", label: "Environment" },
        { icon: "FaBoxOpen", label: "Packages" },
      ],
      whyTitle: "In this course",
      why: [
        "**uv** does all three jobs, fast.",
        "The classic tools: same ideas.",
        "Pick one way per project and stick to it.",
      ],
      exampleTitle: "The tools",
      right: [
        { type: "table", size: 9.5, widths: [0.85, 1.9, 2.3], head: ["Tool", "Job", "Example"], rows: [
          ["pyenv", "Install and switch Python versions", "pyenv install 3.12; pyenv local 3.12"],
          ["venv", "A private environment (built in)", "python -m venv .venv"],
          ["conda", "Environments + non-Python libraries", "conda create -n shop python=3.12"],
          ["pip", "Install packages", "pip install -r requirements.txt"],
          ["uv", "All of the above, much faster", "uv venv --python 3.12"],
        ] },
      ],
      terms: "On Windows, use **pyenv-win** – or let uv fetch the Python version for you.",
      takeaway: "Choose the Python version, then isolate the packages.",
    },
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
      kind: "explainer",
      title: "uv and the Classic Commands",
      demo: "Repo: requirements.txt",
      split: [1, 1.55],
      what: "Every uv command has a classic twin. requirements.txt lists each package with an exact version, so everyone gets the same setup.",
      whyTitle: "requirements.txt",
      why: [
        "**openai==2.44.0** – pinned: the same everywhere.",
        "**pip freeze > requirements.txt** – write down what you have.",
        "Install adds and upgrades; it never removes.",
      ],
      exampleTitle: "Same job, two ways",
      right: [
        { type: "table", size: 9.5, widths: [1.55, 1.75, 1.9], head: ["Job", "uv", "Classic"], rows: [
          ["Get Python 3.12", "uv python install 3.12", "pyenv install 3.12"],
          ["Make .venv", "uv venv --python 3.12", "python -m venv .venv"],
          ["Activate", ".venv\\Scripts\\activate", "(same)"],
          ["Install the list", "uv pip install -r requirements.txt", "pip install -r requirements.txt"],
          ["Add one package", "uv pip install tiktoken", "pip install tiktoken"],
          ["See what's installed", "uv pip list", "pip list"],
        ] },
      ],
      terms: "Mac/Linux activate: **source .venv/bin/activate**. conda users: **conda activate shop**.",
      takeaway: "uv is the fast way; pip is the way everyone knows.",
    },
    {
      kind: "explainer",
      title: "Fork and Clone the Repo",
      demo: "Browser: github.com/atulkahatecdac/agenticai  ·  then a terminal",
      what: "A fork is your own copy of the course repo on GitHub. You can change it and push to it without touching the original.",
      flow: [
        { icon: "FaGithub", label: "Open the repo" },
        { icon: "FaCodeFork", label: "Click Fork" },
        { icon: "FaDownload", label: "Clone your fork" },
      ],
      whyTitle: "Step by step",
      why: [
        "1. Create a free account on github.com.",
        "2. Open github.com/atulkahatecdac/agenticai.",
        "3. Click **Fork**, keep the defaults.",
        "4. On your fork: **Code → HTTPS**, copy the URL.",
      ],
      exampleTitle: "Terminal (CMD or PowerShell)",
      code:
`mkdir C:\\code; cd C:\\code         # macOS/Linux: ~/code
git clone https://github.com/YOUR_USERNAME/agenticai.git
cd agenticai`,
      terms: "Replace **YOUR_USERNAME** with your GitHub user name – or paste the URL you copied. The setup slides that follow start from this clone.",
      takeaway: "Fork once on GitHub, then clone your fork.",
    },
    {
      title: "Set Up the Course Repo – Windows",
      subtitle: "Windows PowerShell, from a blank machine to a running script – uv also fetches Python 3.12",
      demo: "Your fork of github.com/atulkahatecdac/agenticai  ·  README.md → Quick start",
      split: [1.12, 1],
      left: [
        { type: "code", caption: "1. Install uv, Git, VS Code – then reopen the terminal", code:
`winget install astral-sh.uv
winget install Git.Git
winget install Microsoft.VisualStudioCode` },
        { type: "code", caption: "2. Clone your fork and open it", code:
`mkdir C:\\code; cd C:\\code
git clone https://github.com/YOUR_USERNAME/agenticai.git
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
      demo: "Your fork of github.com/atulkahatecdac/agenticai  ·  README.md → Quick start",
      split: [1.12, 1],
      left: [
        { type: "code", caption: "1. Install uv, Git, VS Code – then reopen the terminal", code:
`brew install uv git                               # macOS
brew install --cask visual-studio-code
curl -LsSf https://astral.sh/uv/install.sh | sh   # Linux
sudo apt install git; sudo snap install code --classic` },
        { type: "code", caption: "2. Clone your fork and open it", code:
`mkdir -p ~/code && cd ~/code
git clone https://github.com/YOUR_USERNAME/agenticai.git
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
      demo: "Your fork of github.com/atulkahatecdac/agenticai  ·  README.md → Fallback: plain pip",
      split: [1.12, 1],
      left: [
        { type: "code", caption: "1. Install Python, Git, VS Code – then reopen the terminal", code:
`winget install Python.Python.3.12
winget install Git.Git
winget install Microsoft.VisualStudioCode` },
        { type: "code", caption: "2. Clone your fork and open it", code:
`mkdir C:\\code; cd C:\\code
git clone https://github.com/YOUR_USERNAME/agenticai.git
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
      title: "VS Code and Jupyter Lab",
      demo: "Concept",
      split: [1, 1.3],
      what: "Write and run scripts in VS Code. Jupyter Lab runs code one cell at a time – handy for trying prompts.",
      flow: [
        { icon: "FaCode", label: "VS Code: scripts" },
        { icon: "FaBook", label: "Jupyter: experiments" },
      ],
      whyTitle: "Extensions worth having",
      why: [
        "**Python** + **Pylance** – run, debug, autocomplete.",
        "**Jupyter** – notebooks inside VS Code.",
        "**An AI assistant** – GitHub Copilot or Claude Code.",
        "**.env syntax** – coloured .env files.",
      ],
      exampleTitle: "Settings and Jupyter Lab",
      code:
`// VS Code: Ctrl+Shift+P -> Preferences: Open User Settings (JSON)
"python.terminal.activateEnvironment": true,
"editor.formatOnSave": true,
"files.exclude": { "**/__pycache__": true }

# Jupyter Lab, inside the activated .venv
uv pip install jupyterlab ipykernel
jupyter lab            # opens in the browser
# pick the kernel: Python (.venv)`,
      codeSize: 8.5,
      takeaway: "Scripts in VS Code; quick experiments in a notebook.",
    },
    {
      kind: "explainer",
      title: "A Project Structure for AI Apps",
      demo: "Concept  ·  e.g. 19_capstone/docassist/",
      split: [1, 1.15],
      what: "A predictable layout lets anyone find the API, the agent, the tests and the settings – and keeps secrets out of Git.",
      whyTitle: "The rules",
      why: [
        "Code in one package; one file per job.",
        "Settings from .env, never in the code.",
        ".env.example lists the keys, without values.",
        "Tests next to the code; data and docs apart.",
      ],
      exampleTitle: "shop-assistant/",
      trace:
`shop-assistant/
  app/
    main.py          FastAPI routes (module 02)
    agent.py         the agent and its tools
    rag.py           retrieval (modules 04-05)
    config.py        reads settings from .env
  tests/
    test_agent.py
  data/              FAQ, policies
  .env               secrets - NOT in Git
  .env.example       key names only - in Git
  .gitignore
  requirements.txt
  README.md`,
      takeaway: "Same layout every time – nobody has to hunt.",
    },
    {
      kind: "explainer",
      title: "API Keys in .env, Loaded with python-dotenv",
      demo: "01_basic_test/01_2_api_keys_dotenv.py",
      split: [1, 1.2],
      what: "A key in code ends up on GitHub and in screenshots. Keep it in .env; load_dotenv() puts it in the environment.",
      flow: [
        { icon: "FaFileLines", label: ".env" },
        { icon: "FaGear", label: "load_dotenv()" },
        { icon: "FaKey", label: "os.getenv()" },
      ],
      why: [
        ".env is in .gitignore – it never reaches GitHub.",
        "override=True: .env beats an old terminal value.",
        "Never print a key, not even in a demo.",
      ],
      exampleTitle: "01_2_api_keys_dotenv.py",
      code:
`# .env  (repo root, never committed)
OPENAI_API_KEY=sk-...

from dotenv import load_dotenv
found = load_dotenv(override=True)
key = os.getenv("OPENAI_API_KEY")
print("OPENAI_API_KEY is set:", key is not None)

client = OpenAI()     # finds the key by itself

# Our run:
# Found a .env file: True
# OPENAI_API_KEY is set: True
# OpenAI says: The key functions.`,
      codeSize: 8.5,
      takeaway: "Keys live in .env; code only reads the environment.",
    },
    {
      kind: "explainer",
      title: "Git: Init, Commit, Branch",
      demo: "Terminal",
      split: [1, 1.2],
      what: "Git records snapshots of your project. A branch is a separate line of work: try an idea there, and merge it back only if it works.",
      flow: [
        { icon: "FaCodeCommit", label: "Commit" },
        { icon: "FaCodeBranch", label: "Branch" },
        { icon: "FaCodeMerge", label: "Merge" },
      ],
      why: [
        "Every commit can be looked at or undone.",
        "main always works; experiments live on branches.",
        "Small commits with clear messages.",
      ],
      exampleTitle: "A first repo, a branch, a merge",
      code:
`git init shop-assistant && cd shop-assistant
git add README.md requirements.txt
git commit -m "Start the shop assistant"

git switch -c add-rag            # new branch
# ... edit app/rag.py ...
git add app/rag.py
git commit -m "Add FAQ retrieval"

git switch main
git merge add-rag                # bring it in
git log --oneline --graph`,
      codeSize: 8.5,
      takeaway: "Commit often; experiment on a branch.",
    },
    {
      kind: "explainer",
      title: "Pushing to GitHub with a .gitignore",
      demo: "Terminal  ·  repo: .gitignore",
      split: [1, 1.1],
      what: "A .gitignore lists what Git must never pick up: secrets, the virtual environment, caches and generated files. Write it before the first commit.",
      flow: [
        { icon: "FaFileShield", label: ".gitignore" },
        { icon: "FaCloudArrowUp", label: "git push" },
        { icon: "FaGithub", label: "GitHub" },
      ],
      why: [
        "A key pushed once must be revoked – deleting it isn't enough.",
        "Ignored files never show up in git status.",
        "Check with: git status before every commit.",
      ],
      exampleTitle: ".gitignore and the first push",
      code:
`# .gitignore
.env
.venv/
__pycache__/
*.db
chroma_db/
.ipynb_checkpoints/

# create an empty repo on github.com, then:
git remote add origin https://github.com/<you>/shop-assistant.git
git push -u origin main`,
      codeSize: 8.5,
      takeaway: "Ignore secrets first, then push.",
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
      demo: "01_basic_test/: 01_1 (Ollama), 01_3 (OpenAI)",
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
        "Our run: **Sync total: 10.2 s** – **Async total: 1.8 s**.",
      ],
      exampleTitle: "The code",
      code:
`llm = ChatOpenAI(model="gpt-4o-mini")

# sync - one after another
for prompt in PROMPTS:
    print(llm.invoke(prompt).content)

# async - all at once
results = await asyncio.gather(
    *(llm.ainvoke(p) for p in PROMPTS))`,
      takeaway: "invoke() waits in line; ainvoke() + gather() doesn't.",
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Library Questions, Fast",
      demo: "01_basic_test/01_4_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. Load the key with python-dotenv; print only whether it is set.", "2. Ask 4 member questions one by one, then with asyncio.gather.", "3. Compare the two total times.", "4. Which answers might be wrong for OUR library? Why?"],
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
      title: "Module 01 Summary",
      subtitle: "What you set up",
      built: [
        { tag: "fork", title: "Your own copy of the repo", text: "A fork on GitHub, cloned to your machine" },
        { tag: "venv", title: "An isolated environment", text: ".venv and the repo's pinned requirements" },
        { tag: "tools", title: "A working setup", text: "VS Code, Jupyter Lab, a project layout" },
        { tag: ".env", title: "Secrets handled properly", text: "Keys in .env, loaded with python-dotenv" },
        { tag: "git", title: "Version control", text: "Commits, a branch, a .gitignore, a push" },
        { tag: "async", title: "Concurrent calls", text: "asyncio.gather(): 10.2 s down to 1.8 s" },
      ],
      takeaways: [
        "An agent = an LLM + tools + memory, in a loop, toward a goal",
        "One project, one virtual environment",
        "Pin versions; uv pip install -r requirements.txt",
        "Never commit API keys – .gitignore before the first commit",
        "Use async when the program spends its time waiting",
      ],
      next: "Module 02: FastAPI, Streamlit and Gradio for AI Apps",
    },
  ],
};
