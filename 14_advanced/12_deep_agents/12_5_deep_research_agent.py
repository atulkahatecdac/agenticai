# 12_5 - A "deep agent", 2025 style (like Claude Code or Deep Research).
# A normal tool-calling loop plus four extras, so it can work on a long, open task:
#   1. a to-do list it writes and updates itself   (write_todos)
#   2. files for long notes, outside its context   (write_file, read_file)
#   3. sub-agents, each with a fresh, empty context (research)
#   4. a detailed prompt that says how to use them
# Needs OPENAI_API_KEY and TAVILY_API_KEY.

import json
from pathlib import Path
from dotenv import load_dotenv
from langchain_core.messages import HumanMessage, SystemMessage, ToolMessage
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI
from langchain_tavily import TavilySearch

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
search = TavilySearch(max_results=4)
FILES = {}      # the agent's "file system": a dict, saved to disk at the end


# Step 1 - The to-do list
@tool
def write_todos(todos: list[str]) -> str:
    """Replace the whole to-do list. Mark finished items with [x], open ones with [ ]."""
    print("   TO-DO: " + " | ".join(todos))
    return "To-do list saved."


# Step 2 - Files: long notes live here, not in the conversation
@tool
def write_file(path: str, content: str) -> str:
    """Save text to a file in your workspace."""
    if ".." in path or Path(path).is_absolute():         # stay inside the workspace folder
        return f"Refused: {path} is outside the workspace."
    FILES[path] = content
    print(f"   FILE: wrote {path} ({len(content)} characters)")
    return f"Saved {path}."


@tool
def read_file(path: str) -> str:
    """Read a file from your workspace. Files so far are listed in every research() reply."""
    return FILES.get(path, f"No file named {path}.")


@tool
def web_search(query: str) -> str:
    """Search the web. Returns titles, URLs and snippets."""
    hits = search.invoke(query)["results"]
    return "\n\n".join(f"{h['title']} ({h['url']})\n{h['content'][:400]}" for h in hits)


# Step 3 - One tool-calling loop, used by the main agent and by every sub-agent
def run_loop(system, user, tools, max_steps, label):
    model = llm.bind_tools(tools)
    by_name = {t.name: t for t in tools}
    messages = [SystemMessage(system), HumanMessage(user)]
    for _ in range(max_steps):
        ai = model.invoke(messages)
        messages.append(ai)
        if not ai.tool_calls:
            return ai.content
        for call in ai.tool_calls:
            if call["name"] not in ("write_todos", "write_file"):
                print(f"{label}{call['name']}({json.dumps(call['args'])[:80]})")
            messages.append(ToolMessage(str(by_name[call["name"]].invoke(call["args"])), tool_call_id=call["id"]))
    return "Stopped: step limit reached."


# Step 4 - A sub-agent: one question, a fresh context, its findings go to a file
@tool
def research(question: str) -> str:
    """Give ONE focused question to a research sub-agent. It searches the web and saves its findings to a file."""
    print(f"\n   SUB-AGENT starts: {question}")
    findings = run_loop("You are a research sub-agent. Search the web first, then reply with 4-6 bullet "
                        "points of facts, each with its source URL. No introduction.",
                        question, [web_search], max_steps=4, label="      sub-agent -> ")
    path = f"notes/{len(FILES) + 1}.md"
    write_file.invoke({"path": path, "content": f"# {question}\n\n{findings}"})
    # The main agent gets a short pointer, not the full findings: its context stays small
    return f"Findings saved to {path}. Files so far: {list(FILES)}"


# Step 5 - The main agent's prompt: how to use the to-do list, sub-agents and files
MAIN_PROMPT = """You are a research agent for a small electronics shop.
1. Call write_todos with 3 research questions, then a final 'write report' item.
2. For each question call research() - never search yourself.
3. After each step call write_todos again with the items marked done.
4. Finally read_file every note and write report.md with write_file: a title, a
   3-sentence summary, one short section per question, and sources. Then reply DONE."""

question = "Which budget wireless mice (under $20) should our shop stock in 2026, and why?"
print("QUESTION:", question, "\n")
status = run_loop(MAIN_PROMPT, question, [write_todos, research, write_file, read_file],
                  max_steps=20, label="   main -> ")

# Step 6 - Save the workspace to disk and show the report
out_dir = Path(__file__).parent / "deep_research_output"
for path, content in FILES.items():
    (out_dir / path).parent.mkdir(parents=True, exist_ok=True)
    (out_dir / path).write_text(content, encoding="utf-8")

print(f"\nAgent says: {status}. Files saved to {out_dir}\n")
print(FILES.get("report.md", "(no report.md written)")[:2000])
