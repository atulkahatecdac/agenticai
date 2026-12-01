const M = "03_llm_examples/";

module.exports = {
  section: "Module 03 – LLM Fundamentals and Prompting",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 03",
      title: "LLM Fundamentals, Context and Prompt Engineering",
      subtitle: "How an LLM turns text into an answer, how to call one from code, and how to prompt it well",
      goals: [
        { icon: "FaBrain", title: "Explain how an LLM works", text: "tokens, embeddings, attention, next-token prediction" },
        { icon: "FaPlug", title: "Call OpenAI, Anthropic and Ollama", text: "requests, responses, models and cost" },
        { icon: "FaPenToSquare", title: "Use the main prompting patterns", text: "personas, few-shot, CoT, ToT, ReAct" },
        { icon: "FaGaugeHigh", title: "Control output, tokens and quality", text: "structured output, tool calling, tiktoken, evaluation" },
      ],
      agenda: [
        "How an LLM works, step by step",
        "The context window",
        "The OpenAI and Anthropic APIs; choosing a model",
        "Local models with Ollama",
        "System prompts and personas",
        "Zero/few-shot, chain-of-thought, tree-of-thought, ReAct",
        "Structured output and tool calling",
        "Measuring tokens with tiktoken",
        "Managing the context window",
        "Evaluating LLM output",
      ],
    },
    {
      kind: "explainer",
      title: "How an LLM Works",
      demo: "Concept",
      what: "An LLM reads a huge amount of text, learns which words tend to follow which, and then writes an answer one small piece at a time.",
      flow: [
        { icon: "FaBook", label: "Learn from text" },
        { icon: "FaScissors", label: "Split into tokens" },
        { icon: "FaArrowRight", label: "Guess the next" },
      ],
      whyTitle: "The five steps",
      why: [
        "1. **Train** on books, websites, code, research.",
        "2. **Tokenise:** split text into small pieces.",
        "3. **Embed:** each piece becomes a list of numbers.",
        "4. **Attend:** each piece looks at all the others.",
        "5. **Predict** the next piece, add it, repeat.",
      ],
      exampleTitle: "Tokens, not words",
      trace:
`"ChatGPT is amazing."

-> "Chat" | "G" | "PT" | " is" | " amazing" | "."
   6 tokens

Prices and limits are counted in tokens.
Try it: platform.openai.com/tokenizer`,
      takeaway: "An LLM predicts the next token, again and again.",
    },
    { kind: "image", src: "embedding_space_2d.png", alt: "Step 3 – embeddings: similar meaning, nearby points", demo: "Concept" },
    { kind: "image", src: "attention.png", alt: "Step 4 – attention: each word looks at every other word", demo: "Concept" },
    { kind: "image", src: "next_token_prediction.png", alt: "Step 5 – the model predicts one token at a time", demo: "Concept" },
    {
      kind: "explainer",
      title: "The Context Window",
      demo: "Concept",
      split: [1, 1.05],
      what: "Everything the model can look at in one request: its working memory. Anything outside it, the model simply doesn't see.",
      whyTitle: "What fills it",
      why: [
        "Your instructions (the system prompt).",
        "The conversation so far.",
        "Documents you paste or retrieve.",
        "The user's question – and the model's own answer.",
      ],
      exampleTitle: "How big? (tokens)",
      right: [
        { type: "table", size: 10.5, widths: [1.8, 2.4], head: ["Model", "Context window"], rows: [
          ["GPT-5.5", "Up to 400K"],
          ["Claude 4", "Up to 200K"],
          ["Gemini 2.5 Pro", "Up to 1M"],
          ["Llama 3.1, Mistral Large, DeepSeek-V3", "Up to 128K"],
        ] },
      ],
      terms: "1 token ≈ 0.75 words, so 1,000 tokens ≈ 750 words. Limits change often – compare at artificialanalysis.ai or openrouter.ai/models.",
      takeaway: "If it isn't in the context window, the model can't see it.",
    },

    // ---------------------------------------------------------------- APIs
    {
      title: "The OpenAI API",
      subtitle: "Send a prompt over HTTPS, get generated text back – authenticated by an API key, billed per token",
      demo: M + "03_1_openai_example.py, 03_12_image_ocr.py (vision)",
      split: [1, 1.1],
      left: [
        { type: "chain", size: 10, items: ["Python", "HTTPS", "OpenAI API", "Response"], highlight: [2] },
        { type: "table", size: 10, widths: [1.2, 2.9], head: ["Request field", "Purpose"], rows: [
          ["model", "Which LLM to use"],
          ["instructions", "The AI's role or behaviour (system prompt)"],
          ["input", "The user's prompt or question"],
          ["temperature", "Randomness: 0 = deterministic, 2 = most creative"],
          ["top_p", "Called nucleus sampling, alternative to temperature, consider tokens within the highest cumulative probability group (e.g. top_p = 0.5)"],
          ["top_k", "Not supported in OpenAI, Controls how many of the most probable tokens are considered using text generation"],
        ] },
      ],
      right: [
        { type: "text", text: "**What comes back**", size: 12 },
        { type: "table", size: 10, widths: [1.3, 2.9], head: ["Response field", "Meaning"], rows: [
          ["id", "Unique ID of this response"],
          ["model", "The model that generated it"],
          ["created_at", "Unix timestamp"],
          ["status", "completed, in_progress or incomplete"],
          ["output", "Items generated: messages, tool calls, reasoning"],
          ["output_text", "SDK helper – all text in one string"],
        ] },
      ],
    },
    // The next four slides (sampling infographic + three step-by-step builds) were made by hand in PowerPoint; `box`/`side` reproduce their layout exactly.
    { kind: "image", full: true, src: "sampling_top_k_top_p_temperature.png" },
    {
      kind: "image", title: "Building an AI Agent Step by Step – OpenAI Responses API", titleSize: 24,
      src: "agent_step_by_step_responses_api.png", box: { x: 4.53, y: 1.19, w: 5.45, h: 3.63 },
      side: { box: { x: 0.07, y: 0.92, w: 4.46, h: 4.34 }, size: 12, items: [
        { label: "Import packages", code: "from openai import OpenAI\nfrom dotenv import load_dotenv" },
        { label: "Load API key", code: "load_dotenv()" },
        { label: "Specify which LLM provider to use", code: "client = OpenAI()" },
        { label: "Use the OpenAI API to send a request to OpenAI LLM", code:
`response = client.responses.create(
    model="gpt-4o-mini",
    instructions="You are a person who understands AI very well.",
    input="Explain Artificial Intelligence.",
    temperature=0.9
)` },
        { label: "Print response from the LLM", code: "print(response.output_text)" },
      ] },
    },
    {
      kind: "image", title: "Building an AI Agent Step by Step – OpenAI Agents SDK", titleSize: 24,
      src: "agent_step_by_step_agents_sdk.png", box: { x: 4.37, y: 1.53, w: 5.68, h: 2.9 },
      side: { box: { x: 0.07, y: 0.86, w: 4.46, h: 4.75 }, size: 12, items: [
        { label: "Import packages", code: "from agents import Agent, Runner\nfrom dotenv import load_dotenv" },
        { label: "Load API key", code: "load_dotenv()" },
        { label: "Define an AI Agent", code:
`agent = Agent(
    name="AI Expert",
    instructions="You are a person who understands AI very well.",
    model="gpt-4o-mini"
)` },
        { label: "Run the agent", code:
`response = Runner.run_sync(
    agent,
    "Explain Artificial Intelligence."
)` },
        { label: "Print response from the LLM", code: "print(response.output_text)" },
      ] },
    },
    {
      kind: "image", title: "Building an AI Agent Step by Step – LangChain Version", titleSize: 28,
      src: "agent_step_by_step_langchain.png", box: { x: 4.16, y: 1.32, w: 5.84, h: 2.98 },
      side: { box: { x: 0.07, y: 0.92, w: 4.46, h: 4.64 }, size: 10, items: [
        { label: "Import packages", code: "from langchain_openai import ChatOpenAI\nfrom langchain_core.messages import SystemMessage, HumanMessage\nfrom dotenv import load_dotenv" },
        { label: "Load API key", code: "load_dotenv()" },
        { label: "Specify which LLM provider to use", code:
`client = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0.9
)` },
        { label: "Use the LangChain API to send a request to OpenAI LLM", code:
`response = client.invoke([
    SystemMessage(
        content="You are a person who understands AI very well."
    ),
    HumanMessage(
        content="Explain Artificial Intelligence."
    )
])` },
        { label: "Print response from the LLM", code: "print(response.content)" },
      ] },
    },
    {
      kind: "explainer",
      title: "The Anthropic API",
      demo: "03_llm_examples/03_2_claude_example.py",
      split: [1, 1.2],
      what: "Claude works the same way – send messages, get text back – with two small differences from OpenAI.",
      whyTitle: "The two differences",
      why: [
        "The system prompt is its own setting: **system=**.",
        "**max_tokens** is required.",
        "The text is in response.content[0].text.",
      ],
      exampleTitle: "03_2_claude_example.py",
      code:
`from anthropic import Anthropic
from dotenv import load_dotenv

load_dotenv()
client = Anthropic()

response = client.messages.create(
    model="claude-haiku-4-5-20251001",
    system="You are a friendly Python instructor.",
    max_tokens=200,
    messages=[{"role": "user",
               "content": "Explain loops."}],
)
print(response.content[0].text)`,
      takeaway: "Same idea, different spelling: system= and max_tokens.",
    },
    {
      kind: "explainer",
      title: "Choosing a Model",
      demo: "Concept",
      split: [1, 1.6],
      what: "Small models are fast and cheap. Big models reason better. Pick the smallest one that does the job well.",
      whyTitle: "Rule of thumb",
      why: [
        "Sorting and extracting: **nano / Haiku**.",
        "Chat, RAG, most agents: **mini / Sonnet**.",
        "Hard coding and research: **GPT-5 / Opus**.",
      ],
      exampleTitle: "Prices per 1M tokens (in / out)",
      right: [
        { type: "table", size: 10, widths: [1.3, 1.4, 2.4], head: ["Model", "Price", "Good for"], rows: [
          ["GPT-5 nano", "$0.05 / $0.40", "High-volume sorting, extraction"],
          ["GPT-5 mini", "$0.25 / $2.00", "Chatbots, RAG, agents – best value"],
          ["GPT-5", "$1.25 / $10.00", "Coding, research, hard agents"],
          ["Claude Haiku", "Lowest", "Fast chat, summaries"],
          ["Claude Sonnet", "Medium", "Everyday workhorse"],
          ["Claude Opus", "Highest", "The hardest problems"],
        ] },
      ],
      terms: "List prices at the time of writing – check the pricing page before estimating.",
      takeaway: "Start small; move up only if quality needs it.",
    },
    {
      kind: "explainer",
      title: "Local Models with Ollama",
      demo: "03_llm_examples/03_3_ollama_example.py, 03_4_ollama_chatbot.py, 03_5_ollama_chatbot_streamlit.py",
      split: [1, 1.1],
      what: "Ollama runs open models on your own machine. Once a model is downloaded, no internet and no API bill.",
      flow: [
        { icon: "FaDownload", label: "Install" },
        { icon: "FaCloudArrowDown", label: "Pull a model" },
        { icon: "FaPlay", label: "Run / call it" },
      ],
      whyTitle: "Which model?",
      why: [
        "**Qwen 3** – general use, RAG, agents.",
        "**Gemma 3** – vision, chat. **DeepSeek R1** – reasoning.",
        "**Qwen3-Coder** – code. **Phi** – small and fast.",
      ],
      exampleTitle: "Commands, and Python",
      code:
`ollama pull qwen3:8b     # download
ollama run qwen3:8b      # chat in the terminal
ollama list              # what's on disk
ollama rm qwen3:8b       # delete

# Ollama speaks the OpenAI API:
client = OpenAI(base_url="http://localhost:11434/v1",
                api_key="ollama")`,
      terms: "Also works with LangChain, LangGraph, n8n and Open WebUI.",
      takeaway: "Free, private, offline – at the cost of some quality.",
    },

    // ---------------------------------------------------------------- prompting
    {
      kind: "explainer",
      title: "Giving the Model a Role",
      demo: "03_llm_examples/03_6_prompting_techniques.py",
      split: [1, 1.2],
      what: "A system prompt sets who the model is, what it should do and how to answer – before the user says anything.",
      flow: [
        { icon: "FaUserTie", label: "Role" },
        { icon: "FaListCheck", label: "Rules" },
        { icon: "FaComment", label: "Style" },
      ],
      whyTitle: "What to include",
      why: [
        "Role and goal: who it is, what it's for.",
        "Rules: what to do, what to avoid.",
        "Format and tone: how answers should look.",
      ],
      exampleTitle: "Example: a doctor persona",
      trace:
`You are an experienced physician
specialising in internal medicine.
Always:
- Explain medical terms simply.
- Recommend a professional for
  emergencies.
- Do not diagnose with certainty
  from limited data.`,
      terms: "This is called a **persona** in the **system prompt**.",
      takeaway: "Tell the model who it is before it starts talking.",
    },
    {
      kind: "explainer",
      title: "Showing Examples",
      demo: "03_llm_examples/03_6_prompting_techniques.py",
      what: "You can just ask (zero-shot), or first show the model a few solved examples (few-shot). Examples teach the format and the edge cases.",
      flow: [
        { icon: "FaComment", label: "0 examples" },
        { icon: "FaComments", label: "1 example" },
        { icon: "FaLayerGroup", label: "2+ examples" },
      ],
      why: [
        "**Zero-shot:** fine for simple questions, summaries.",
        "**Few-shot:** more consistent on tricky tasks.",
        "More examples = a longer, costlier prompt.",
      ],
      exampleTitle: "Few-shot: classify a review",
      trace:
`Excellent service.     -> Positive
Very slow delivery.    -> Negative
Damaged packaging.     -> Negative
Arrived on time, works
perfectly.             -> ?

Model: Positive`,
      takeaway: "Show, don't just tell.",
    },
    {
      kind: "explainer",
      title: "Thinking Step by Step",
      demo: "03_llm_examples/03_6_prompting_techniques.py",
      what: "Ask the model to reason step by step before it answers. You can then see – and check – how it got there.",
      flow: [
        { icon: "FaCircleQuestion", label: "Question" },
        { icon: "FaListOl", label: "Steps first" },
        { icon: "FaCircleCheck", label: "Then answer" },
      ],
      why: [
        "Better on logic, planning and maths.",
        "You can spot the step that went wrong.",
        "Costs more tokens – use it where it helps.",
      ],
      exampleTitle: "$1,200 laptop for coding, ML, gaming",
      trace:
`Without: "Laptop B - best balance."
         (why? we can't check)

With "reason step by step first":
1. Budget limit: $1,200
2. Coding: fast CPU, 16 GB+ RAM
3. ML and gaming: a real GPU
4. Laptop B: i7, 16 GB, RTX 4060 - $1,180
So: Laptop B meets every need.`,
      terms: "This is **chain-of-thought (CoT)** prompting.",
      takeaway: "Ask for the steps, not just the answer.",
    },
    { kind: "image", src: "tree_of_thought.png", alt: "Tree-of-Thought: explore several reasoning paths, evaluate them, keep the best", demo: M + "03_6_prompting_techniques.py" },
    {
      kind: "explainer",
      title: "Think, Act, Look, Repeat",
      demo: "03_llm_examples/03_6_prompting_techniques.py",
      what: "The model writes a thought, calls a tool, reads the result – and uses it to decide the next step. This is how most agents work.",
      flow: [
        { icon: "FaLightbulb", label: "Thought" },
        { icon: "FaWrench", label: "Action" },
        { icon: "FaEye", label: "Observation" },
      ],
      why: [
        "The model fetches facts instead of guessing.",
        "Each result shapes the next step.",
        "You can read the whole trail afterwards.",
      ],
      exampleTitle: "Rs 10 lakh for 10 years – where?",
      trace:
`Thought: I need the user's risk profile
Action:  getCustomerProfile(id)
Observe: age 38, moderate risk
Thought: compare the options
Action:  getInvestmentOptions([...])
Observe: equity 12% high, FD 7% low,
         balanced 10% medium
Answer:  a balanced fund`,
      terms: "This is **ReAct** = Reason + Act.",
      takeaway: "Reason, act, observe – then answer.",
    },

    // ---------------------------------------------------------------- output, tools, tokens, eval
    {
      kind: "explainer",
      title: "Structured Output",
      demo: "03_llm_examples/03_7_structured_output_investment_advisor.py",
      split: [1, 1.3],
      what: "Describe the shape you want as a Pydantic class. The model must fill exactly those fields, so your code can rely on them.",
      flow: [
        { icon: "FaFileCode", label: "Describe fields" },
        { icon: "FaRobot", label: "Model fills them" },
        { icon: "FaCircleCheck", label: "Checked object" },
      ],
      why: [
        "No parsing free text.",
        "Wrong types and missing fields are caught.",
        "Better than \"JSON mode\": that only promises valid JSON.",
      ],
      exampleTitle: "03_7 (condensed)",
      code:
`class InvestmentRecommendation(BaseModel):
    risk_profile: Literal["Low", "Medium", "High"]
    recommended_product: str
    expected_return: float   # annual, in percent
    reason: str

response = client.responses.parse(
    model="gpt-4o-mini",
    input=[{"role": "system", "content": "..."},
           {"role": "user", "content": customer_profile}],
    text_format=InvestmentRecommendation)

rec = response.output_parsed
# {"risk_profile": "Medium",
#  "recommended_product": "Balanced Fund", ...}`,
      codeSize: 9,
      takeaway: "Code reads the answer? Ask for a fixed shape.",
    },
    // The next three slides were added by hand in PowerPoint; `box` reproduces their layout.
    { kind: "image", title: "Tools, SQLDatabaseToolkit (LangChain), MCP Server", src: "db_tools_problem_and_solution.png", box: { x: 0.62, y: 0.82, w: 8.07, h: 4.54 } },
    { kind: "image", title: "Tools, SQLDatabaseToolkit (LangChain), MCP Server", src: "db_tool_call_walkthrough.png", box: { x: 0.74, y: 0.85, w: 8.21, h: 4.62 } },
    { kind: "image", title: "Tools, SQLDatabaseToolkit (LangChain), MCP Server", src: "db_access_three_ways.png", box: { x: 0.76, y: 0.85, w: 8.34, h: 4.7 } },
    {
      kind: "explainer",
      title: "Letting the Model Use a Tool",
      demo: "03_llm_examples/03_8_create_sales_db.py → 03_llm_examples/03_9_sales_db_agent.py",
      split: [1, 1.25],
      what: "Give the model a Python function. It decides when to call it and with what arguments; the SDK runs it and hands back the result.",
      flow: [
        { icon: "FaCircleQuestion", label: "Question" },
        { icon: "FaWrench", label: "Model calls run_sql" },
        { icon: "FaComment", label: "Answer" },
      ],
      whyTitle: "Try asking",
      why: [
        "Total revenue for Laptop?",
        "Top three products by revenue?",
        "Total revenue in March 2026?",
      ],
      exampleTitle: "03_9_sales_db_agent.py (condensed)",
      code:
`@function_tool
def run_sql(query: str) -> str:
    """Execute a read-only SQL query on the sales database."""
    ...

agent = Agent(name="Sales Assistant", model="gpt-4o-mini",
    instructions="Use the run_sql tool whenever "
                 "database information is needed.",
    tools=[run_sql])
Runner.run_sync(agent, "Which products generated "
                       "more than Rs 200,000 in revenue?")`,
      terms: "Careful: \"read-only\" is only a word in the docstring. Open the database read-only before handing an LLM SQL.",
      takeaway: "The model picks the tool and the arguments; your code runs it.",
    },
    {
      kind: "explainer",
      title: "Writing Good Tool Descriptions",
      demo: "03_llm_examples/03_9_sales_db_agent.py",
      split: [1, 1.35],
      what: "The model only sees a tool's name, description and arguments. That text decides when – and how well – it gets used.",
      whyTitle: "Four things to say",
      why: [
        "① What it does and returns.",
        "② What input looks like, with an example.",
        "③ Edge cases: no rows, bad input, too much.",
        "④ Which other tool to use instead, and when.",
        "Name tools verb_noun; return errors as text.",
      ],
      exampleTitle: "run_sql, rewritten",
      code:
`@function_tool
def run_sql(query: str) -> str:
    """Run one read-only SQLite SELECT on the \`sales\` table
    (product, quantity, revenue, sale_date) and return the
    rows as text, one row per line.                       ①

    Input: a single SELECT statement, e.g.
      SELECT product, SUM(revenue) FROM sales GROUP BY product
      SELECT * FROM sales WHERE sale_date LIKE '2026-03%' ②

    Returns "No rows" when nothing matches and "Error: ..."
    for invalid SQL. Fix the query and retry. Output stops at
    50 rows, so use LIMIT or aggregate.                   ③

    For one product's total revenue, use
    get_product_revenue(product) instead.                 ④
    """`,
      codeSize: 8.5,
      takeaway: "The description is the tool's instruction manual.",
    },
    {
      kind: "explainer",
      title: "Counting Tokens",
      demo: "03_llm_examples/03_10_tiktoken_tokenization_example.py, 03_11_tiktoken_tokenization_hindi_example.py",
      split: [1, 1.15],
      what: "Count tokens before you send a request – to estimate the cost and to stay inside the context window.",
      flow: [
        { icon: "FaFileLines", label: "Text" },
        { icon: "FaScissors", label: "tiktoken" },
        { icon: "FaHashtag", label: "Token count" },
      ],
      why: [
        "You pay per input and output token.",
        "Too long? Trim or split before the limit.",
        "Hindi needs many more tokens for the same meaning.",
      ],
      exampleTitle: "03_10 (the core)",
      code:
`import tiktoken

encoding = tiktoken.encoding_for_model("gpt-4o-mini")

def show_tokens(text):
    tokens = encoding.encode(text)
    print(f"Number of tokens: {len(tokens)}")
    for token_id in tokens:
        print(token_id, "->",
              repr(encoding.decode([token_id])))`,
      takeaway: "Count first – tokens are both your budget and your limit.",
    },
    {
      kind: "explainer",
      title: "When the Conversation Gets Too Long",
      demo: "03_llm_examples/03_13_context_window_strategies.py",
      split: [1, 1.15],
      what: "Long chats outgrow the context window. Keep only the newest turns, or squeeze the old ones into a short summary.",
      flow: [
        { icon: "FaScissors", label: "Keep the newest" },
        { icon: "FaFileLines", label: "Summarise the old" },
      ],
      why: [
        "**Keep newest:** free; old facts are lost.",
        "**Summarise:** one extra call; keeps names and IDs.",
        "One huge document? Split it, or use RAG.",
      ],
      exampleTitle: "21-turn chat: \"What's my order number?\"",
      trace:
`Keep newest (380 tokens):
  "I don't know" - turn 1 was cut

Summary (311 tokens):
  "ORD-4471, for Priya" - kept`,
      terms: "In code: **trim_messages(..., strategy=\"last\")** for the first; an LLM summary as a SystemMessage for the second. These are **windowing** and **summarisation**.",
      takeaway: "Cut the old turns – or summarise them first.",
    },
    {
      kind: "explainer",
      title: "Checking the Answers",
      demo: "Concept",
      split: [1, 1.45],
      what: "The same question can get different answers. So measure quality on purpose, before real users see it.",
      whyTitle: "Later in the course",
      why: [
        "Module 09 (LangSmith) automates these checks.",
        "Module 14 (RAGAS) scores RAG answers.",
        "Start simple: a list of questions you re-run.",
      ],
      exampleTitle: "Seven things to check",
      right: [
        { type: "table", size: 10, widths: [1.35, 3.25], head: ["Check", "Question it answers"], rows: [
          ["Accuracy", "Is it factually correct?"],
          ["Relevance", "Does it answer what was asked?"],
          ["Completeness", "Are all the points covered?"],
          ["Consistency", "Similar questions, similar answers?"],
          ["Safety", "Does it refuse harmful requests?"],
          ["Latency", "Is it fast enough?"],
          ["Cost", "How many tokens does it use?"],
        ] },
      ],
      takeaway: "Measure quality before you ship, not after.",
    },
    {
      kind: "summary",
      title: "Module 03 Summary",
      subtitle: "What you built",
      built: [
        { tag: "API", title: "Three providers", text: "OpenAI, Anthropic and a local Ollama model" },
        { tag: "prompt", title: "Prompting patterns", text: "Personas, few-shot, CoT, ToT and ReAct on one use case" },
        { tag: "JSON", title: "Structured output", text: "A Pydantic investment recommendation" },
        { tag: "tool", title: "A tool-calling agent", text: "Natural-language questions over a sales database" },
      ],
      takeaways: [
        "An LLM predicts the next token from everything in its context",
        "The context window is a budget – count tokens",
        "Use the smallest model that does the job well",
        "Prompt structure (role, rules, format) drives quality",
        "Ask for structured output whenever code consumes the answer",
      ],
      next: "Module 04: Embeddings, Vector Databases and Semantic Search",
    },
  ],
};
