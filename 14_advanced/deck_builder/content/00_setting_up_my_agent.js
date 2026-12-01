// Hands-on setup before Module 01: students fork the repo, start a fresh uv
// project on a scratch branch, and make a first LangChain call. There is no
// demo script in the repo for this section, so DEMO lines name the terminal
// command or the student's own main.py.
const MAIN = "Your project: main.py  ·  uv run main.py";

module.exports = {
  section: "Setting Up My Agent",
  slides: [
    {
      kind: "opener",
      eyebrow: "Before Module 01",
      title: "Setting Up My Agent",
      subtitle: "From a GitHub account to a working LangChain call – on OpenAI and on a local model",
      goals: [
        { icon: "FaCodeFork", title: "Your own copy of the course repo", text: "Fork, clone and a scratch branch to play in" },
        { icon: "FaBoxOpen", title: "A fresh Python project with uv", text: "uv init, uv add, uv run" },
        { icon: "FaKey", title: "API keys kept out of git", text: ".env, python-dotenv and a proper .gitignore" },
        { icon: "FaRobot", title: "A first LLM call", text: "A LangChain chain on OpenAI, then on Ollama" },
      ],
      agenda: [
        "Fork and clone the repo",
        "A scratch branch to experiment in",
        "Install uv",
        "Create the project and add packages",
        "Keep the API key in .env",
        "Read the key from code",
        "Your first LangChain chain",
        "Run it locally with Ollama",
      ],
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
`cd C:\\
git clone https://github.com/YOUR_USERNAME/agenticai
cd agenticai`,
      terms: "Replace **YOUR_USERNAME** with your GitHub user name – or paste the URL you copied.",
      takeaway: "Fork once on GitHub, then clone your fork.",
    },
    {
      kind: "explainer",
      title: "A Scratch Branch to Experiment In",
      demo: "Terminal: git switch --orphan test-agent  ·  git status",
      what: "An \"orphan\" branch starts completely empty, with no history. It gives you a clean folder for your own project inside the repo.",
      flow: [
        { icon: "FaCodeBranch", label: "New empty branch" },
        { icon: "FaFlask", label: "Experiment" },
        { icon: "FaTrashCan", label: "Delete it later" },
      ],
      whyTitle: "Good to know",
      why: [
        "Until the first commit, git branch doesn't list it – use git status.",
        "To leave it, commit first: your files clash with main's.",
        "Deleting it leaves main untouched.",
      ],
      exampleTitle: "Create it, and delete it later",
      code:
`git switch --orphan test-agent
git status
# On branch test-agent
# No commits yet

# later:
git add -A
git commit -m "My first agent"
git switch main
git branch -D test-agent`,
      takeaway: "A clean, throw-away place to try things.",
    },
    {
      kind: "explainer",
      title: "Install uv",
      demo: "Terminal: uv --version",
      what: "uv is one fast tool for Python versions, virtual environments and packages. It replaces pyenv, venv and pip.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Check" },
        { icon: "FaDownload", label: "Install" },
        { icon: "FaRotateRight", label: "Reopen terminal" },
      ],
      why: [
        "One tool instead of three.",
        "Installs packages many times faster than pip.",
        "Can download the right Python version for you.",
      ],
      exampleTitle: "Commands",
      code:
`uv --version          # already installed?

# if not (works from CMD and PowerShell):
powershell -ExecutionPolicy ByPass -c
  "irm https://astral.sh/uv/install.ps1 | iex"

# close and reopen the terminal, then:
uv --version          # prints a version number`,
      takeaway: "Install uv once; reopen the terminal; check the version.",
    },
    {
      kind: "explainer",
      title: "Create the Project",
      demo: "Terminal: uv init  ·  uv add …  ·  uv run main.py",
      what: "uv init writes the project files. uv add installs a package and creates the .venv the first time. uv run runs your code inside it.",
      flow: [
        { icon: "FaFolderPlus", label: "uv init" },
        { icon: "FaBoxOpen", label: "uv add" },
        { icon: "FaPlay", label: "uv run" },
      ],
      whyTitle: "No activate needed",
      why: [
        "uv run always uses the project's .venv.",
        "Activate only to run plain python:",
        "CMD: .venv\\Scripts\\activate",
        "PowerShell: .venv\\Scripts\\Activate.ps1",
      ],
      exampleTitle: "Inside the agenticai folder",
      code:
`uv init                  # main.py, pyproject.toml
uv add langchain langchain-core
uv add langchain-openai  # OpenAI models
uv add python-dotenv     # reads .env
uv run main.py`,
      terms: "PowerShell blocks Activate.ps1? Run **Set-ExecutionPolicy -Scope CurrentUser RemoteSigned** once.",
      takeaway: "uv init, uv add, uv run – that's the whole workflow.",
    },
    {
      kind: "explainer",
      title: "Keep the API Key in .env",
      demo: "Project folder: .gitignore and .env",
      what: "Your API key goes in a file called .env. Git is told to ignore that file, so the key never reaches GitHub.",
      flow: [
        { icon: "FaFileShield", label: "Get .gitignore" },
        { icon: "FaKey", label: "Create .env" },
        { icon: "FaLock", label: "Key stays local" },
      ],
      whyTitle: "Watch out",
      why: [
        "In PowerShell type **curl.exe**, not curl (an alias).",
        "Name it exactly **.env** – Notepad may save .env.txt; choose \"All files\".",
        "Never paste a key into your code.",
      ],
      exampleTitle: "Two files",
      code:
`# 1. GitHub's standard Python .gitignore (lists .env)
curl.exe -o .gitignore https://raw.githubusercontent.com/
  github/gitignore/main/Python.gitignore

# 2. .env
OPENAI_API_KEY=sk-...your key...`,
      takeaway: "Keys live in .env, and .env lives in .gitignore.",
    },
    {
      kind: "explainer",
      title: "Read the Key from Code",
      demo: MAIN,
      split: [1, 1.2],
      what: "load_dotenv() copies the values from .env into the environment. os.environ then reads them like any setting.",
      flow: [
        { icon: "FaFile", label: ".env" },
        { icon: "FaGears", label: "load_dotenv()" },
        { icon: "FaCode", label: "os.environ" },
      ],
      whyTitle: "Print a mask",
      why: [
        "Show only the first and last few characters.",
        "Enough to see that it loaded.",
        "Never print the whole key.",
      ],
      exampleTitle: "main.py",
      code:
`from dotenv import load_dotenv
import os

load_dotenv()

def main():
    print("Hello from AI Agents!")
    api_key = os.environ.get("OPENAI_API_KEY")
    if api_key:
        print("OPENAI_API_KEY:", api_key[:8] + "..." + api_key[-4:])
    else:
        print("OPENAI_API_KEY not found!")

if __name__ == "__main__":
    main()`,
      codeSize: 9,
      terms: "Output: **OPENAI_API_KEY: sk-proj-...a1B2**",
      takeaway: "load_dotenv() first, then read the key.",
    },
    {
      kind: "explainer",
      title: "Your First LangChain Chain",
      demo: MAIN,
      split: [1, 1.5],
      what: "A prompt with a blank to fill, piped into a model. Fill the blank with a biography; get back a summary and two facts.",
      flow: [
        { icon: "FaFileLines", label: "Prompt" },
        { icon: "FaRobot", label: "Model" },
        { icon: "FaComment", label: "Answer" },
      ],
      whyTitle: "The three pieces",
      why: [
        "**PromptTemplate** – text with an {information} blank.",
        "**ChatOpenAI** – the model, set up once.",
        "**prompt | llm** – the filled prompt flows into the model.",
      ],
      exampleTitle: "main.py",
      code:
`from dotenv import load_dotenv
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI
load_dotenv()

information = """Geoffrey Hinton is a British-Canadian computer
scientist, a pioneer of deep learning ... (paste a full bio)"""

summary_template = """Given the information {information}
about a person, I want you to create:
1. A short summary
2. Two interesting facts about them"""
prompt = PromptTemplate.from_template(summary_template)
llm = ChatOpenAI(model="gpt-5")
chain = prompt | llm
response = chain.invoke({"information": information})
print(response.content)`,
      codeSize: 8.5,
      terms: "gpt-5 accepts only the default temperature – leave temperature=0 out.",
    },
    {
      kind: "explainer",
      title: "Run It Locally with Ollama",
      demo: "ollama.com  ·  ollama pull qwen3:8b  ·  uv run main.py",
      what: "Same chain, but the model runs on your own machine. No API key, no cost per call.",
      flow: [
        { icon: "FaDownload", label: "Install Ollama" },
        { icon: "FaCloudArrowDown", label: "Pull a model" },
        { icon: "FaRightLeft", label: "Swap one line" },
      ],
      whyTitle: "Good to know",
      why: [
        "Install Ollama first from ollama.com.",
        "qwen3:8b is about 5 GB; small laptop? try qwen3:1.7b.",
        "The prompt and the chain stay exactly the same.",
      ],
      exampleTitle: "Terminal, then main.py",
      code:
`ollama --version
ollama pull qwen3:8b
ollama run qwen3:8b       # /bye to exit
uv add langchain-ollama

# main.py - swap the model
from langchain_ollama import ChatOllama
# llm = ChatOpenAI(model="gpt-5")
llm = ChatOllama(model="qwen3:8b", temperature=0)`,
      takeaway: "Switching providers is a one-line change.",
    },
    {
      kind: "summary",
      title: "Setup Summary",
      subtitle: "What you set up",
      built: [
        { tag: "git", title: "Your fork and a scratch branch", text: "Clone of your fork, test-agent to experiment in" },
        { tag: "uv", title: "A uv project", text: "pyproject.toml, .venv, LangChain packages" },
        { tag: ".env", title: "A key kept out of git", text: "Loaded with python-dotenv, ignored by .gitignore" },
        { tag: "LLM", title: "A working chain", text: "On OpenAI and on a local Ollama model" },
      ],
      takeaways: [
        "Fork to get your own copy you can push to",
        "uv init, uv add, uv run – no manual pip or activate",
        "Keys go in .env, and .env goes in .gitignore",
        "A chain is a prompt piped into a model",
        "Switching providers is a one-line change",
      ],
      next: "Module 01: Python & AI Dev Environment",
    },
  ],
};
