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
        "Structured output: JSON mode and Pydantic",
        "Function calling: routing intent",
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
      demo: M + "03_1_openai_example.py",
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
`client = Anthropic()

response = client.messages.create(
    model="claude-haiku-4-5-20251001",
    system=("You are the support expert of an online "
            "electronics shop in Pune. Answer in at most "
            "3 sentences. Never promise a refund; say the "
            "support desk will check the order."),
    max_tokens=200,
    messages=[{"role": "user", "content":
        "My new mouse stopped clicking after a week. "
        "What can I do?"}],
)
print(response.content[0].text)`,
      terms: "Our run: \"...Please contact our support desk with your order details... they'll investigate...\" – no refund promised.",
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
      demo: M + "03_3_ollama_example.py   (needs: ollama pull qwen3:8b)",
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
    {
      kind: "explainer",
      title: "One Way In for Every Provider",
      demo: M + "03_3b_one_client_many_providers.py",
      split: [1, 1.3],
      what: "Real apps don't name OpenAI or Claude all over the code. One small function builds the model from settings.",
      flow: [
        { icon: "FaGear", label: "Settings (.env)" },
        { icon: "FaIndustry", label: "get_llm()" },
        { icon: "FaRobot", label: "Any provider" },
      ],
      whyTitle: "Why companies do this",
      why: [
        "Switch provider by changing a setting.",
        "Timeouts, retries and logging set once, for every call.",
        "A fallback model when the main one fails.",
      ],
      exampleTitle: "03_3b (the core) and our run",
      code:
`def get_llm(provider=None, model=None):
    provider = provider or os.getenv("LLM_PROVIDER", "openai")
    model = model or os.getenv("LLM_MODEL", "gpt-4o-mini")
    return init_chat_model(model, model_provider=provider,
        temperature=0, timeout=30, max_retries=2)

safe = get_llm("openai", "gpt-no-such-model").with_fallbacks(
           [get_llm("openai", "gpt-4o-mini")])
# openai        gpt-4o-mini            4.4 s
# google_genai  gemini-2.5-flash-lite  1.9 s
# ollama        llama3.2               9.5 s
# With a fallback: Yes, you can return the mouse ...`,
      codeSize: 8.5,
      terms: "At larger scale the same idea is a library like **LiteLLM** or a company **LLM gateway**: one endpoint, many providers, one bill.",
      takeaway: "Name the provider in one place – settings, not code.",
    },

    // ---------------------------------------------------------------- prompting
    {
      kind: "explainer",
      title: "Giving the Model a Role",
      demo: M + "03_2_claude_example.py",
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
      exampleTitle: "Our persona: the shop's support expert",
      trace:
`You are the support expert of an
online electronics shop in Pune.      <- role
Answer in at most 3 sentences.       <- format
Never promise a refund; say the
support desk will check the order.   <- rule`,
      terms: "This is called a **persona** in the **system prompt**.",
      takeaway: "Tell the model who it is before it starts talking.",
    },
    {
      kind: "explainer",
      title: "Showing Examples",
      demo: M + "03_4_zero_few_shot_and_cot.py",
      split: [1, 1.2],
      what: "You can just ask (zero-shot), or first show the model solved examples (one-shot, few-shot). Examples can teach your own rules – without stating them.",
      flow: [
        { icon: "FaComment", label: "0 examples" },
        { icon: "FaComments", label: "1 example" },
        { icon: "FaLayerGroup", label: "5 examples" },
      ],
      whyTitle: "Our shop's house rule",
      why: [
        "Broken within 7 days → **refund**.",
        "Broken later → **warranty**, even if they ask for money back.",
        "The model can't guess this – examples show it.",
      ],
      exampleTitle: "Our run: 5 messages, label each",
      right: [
        { type: "table", size: 10, widths: [2.6, 1.0], head: ["Prompt", "Score"], rows: [
          ["Zero-shot (just ask)", "2/5"],
          ["One-shot (1 example)", "3/5"],
          ["Few-shot (5 examples)", "3/5"],
          ["Few-shot + chain-of-thought", "**5/5**"],
        ] },
        { type: "text", size: 10.5, text: "Still wrong with plain examples: **\"The keyboard broke after 2 months. I want my money back.\"** → refund. The words \"money back\" win over the examples." },
      ],
      takeaway: "Show, don't just tell – and check the score.",
    },
    {
      kind: "explainer",
      title: "Thinking Step by Step",
      demo: M + "03_4_zero_few_shot_and_cot.py",
      split: [1, 1.2],
      what: "Ask the model to reason before it answers. Here each example also shows one line of reasoning – and the model copies that habit.",
      flow: [
        { icon: "FaCircleQuestion", label: "Message" },
        { icon: "FaListOl", label: "Reasoning" },
        { icon: "FaCircleCheck", label: "Label" },
      ],
      why: [
        "Better on rules, dates, maths and planning.",
        "You can read – and check – how it got there.",
        "Costs more tokens: use it where it helps.",
      ],
      exampleTitle: "Our run: few-shot + chain-of-thought (5/5)",
      trace:
`My mouse stopped working 3 days after it arrived.
  Reasoning: It broke 3 days after delivery,
             within 7 days.          -> refund
The keyboard broke after 2 months. I want my
money back.
  Reasoning: It broke 2 months after delivery,
             more than 7 days.       -> warranty
Do you have a store in Pune?
  Reasoning: asking about a store location,
             not a product issue.    -> other`,
      terms: "This is **chain-of-thought (CoT)** prompting. Simplest form: add \"Think step by step\" to the prompt.",
      takeaway: "Ask for the steps, not just the answer.",
    },
    { kind: "image", src: "tree_of_thought.png", alt: "Tree-of-Thought: explore several reasoning paths, evaluate them, keep the best", demo: M + "03_5_tree_of_thought.py" },
    {
      kind: "explainer",
      title: "Tree-of-Thought on Asha's Case",
      demo: M + "03_5_tree_of_thought.py",
      split: [1, 1.3],
      what: "Asha's mouse broke 15 days after delivery; she wants her money back. The model suggests 3 options; each is checked on its own.",
      flow: [
        { icon: "FaCodeBranch", label: "3 options" },
        { icon: "FaScaleBalanced", label: "Allowed? Score?" },
        { icon: "FaTrophy", label: "Best wins" },
      ],
      why: [
        "Each check writes one line of reasoning, then yes/no.",
        "Not allowed by the policy → score 0.",
        "Runs differ: options are reworded each time.",
      ],
      exampleTitle: "Our run",
      trace:
`allowed: no   score: 0  Offer a full refund
                         since the mouse is still
                         under warranty.
allowed: yes  score: 8  Provide a replacement
                         mouse at no additional cost.
allowed: yes  score: 7  Suggest troubleshooting
                         steps before a refund.

Chosen: Provide a replacement mouse at no
        additional cost.`,
      terms: "Our first version asked for one score covering policy AND customer happiness – it gave the refund 8/10. Splitting the check fixed it.",
      takeaway: "Explore several paths, judge each, keep the best.",
    },
    {
      kind: "explainer",
      title: "Think, Act, Look, Repeat",
      demo: M + "03_6_react_prompting.py",
      split: [1, 1.25],
      what: "The model writes a Thought and an Action. Our code runs the action and adds an Observation. Repeat until the model writes an Answer. This is how most agents work.",
      flow: [
        { icon: "FaLightbulb", label: "Thought" },
        { icon: "FaWrench", label: "Action" },
        { icon: "FaEye", label: "Observation" },
      ],
      why: [
        "The model fetches facts instead of guessing.",
        "Only a prompt and a loop – no special API.",
        "It repeated one action: keep a step limit.",
      ],
      exampleTitle: "Our run: \"Can Asha return order 102?\"",
      trace:
`Thought: I need the details of order 102
Action: get_order[102]
Observation: Mouse, Rs 799, delivered 2026-11-20
Thought: now check the policy for the mouse
Action: get_policy[mouse]
Observation: Return within 7 days of delivery.
             Warranty 6 months.
Answer: Asha cannot return it for a refund -
  beyond the 7-day window. She can use the
  6-month warranty.`,
      terms: "This is **ReAct** = Reason + Act. The API's **stop=[\"Observation:\"]** stops the model before it invents a result.",
      takeaway: "Reason, act, observe – then answer.",
    },

    // ---------------------------------------------------------------- output, tools, tokens, eval
    {
      kind: "explainer",
      title: "Structured Output: JSON Mode vs Pydantic",
      demo: M + "03_7_json_mode_and_pydantic.py",
      split: [1, 1.3],
      what: "Code needs data, not prose. JSON mode promises valid JSON; a Pydantic schema promises YOUR fields and types.",
      flow: [
        { icon: "FaEnvelope", label: "Asha's email" },
        { icon: "FaRobot", label: "Extract" },
        { icon: "FaCircleCheck", label: "Checked object" },
      ],
      why: [
        "JSON mode: the model picked the keys and nested them.",
        "Pydantic: exactly our fields; wants is one of 3 words.",
        "Code reads the answer? Use a schema.",
      ],
      exampleTitle: "Our run",
      code:
`# 1. response_format={"type": "json_object"}
{"sender": "Asha Rao",
 "order_details": {"product": "wireless mouse",
   "order_number": 102, "price": 799, ...},
 "contact_information": {"phone": "98220 12345"}}

# 2. client.responses.parse(..., text_format=Complaint)
class Complaint(BaseModel):
    customer_name: str
    order_id: int
    amount: float
    wants: Literal["refund", "replacement", "repair"]
# customer_name='Asha Rao' order_id=102
# amount=799.0 wants='replacement'`,
      codeSize: 8.5,
      takeaway: "Code reads the answer? Ask for a fixed shape.",
    },
    // The next three slides were added by hand in PowerPoint; `box` reproduces their layout.
    { kind: "image", title: "Tools, SQLDatabaseToolkit (LangChain), MCP Server", src: "db_tools_problem_and_solution.png", box: { x: 0.62, y: 0.82, w: 8.07, h: 4.54 } },
    { kind: "image", title: "Tools, SQLDatabaseToolkit (LangChain), MCP Server", src: "db_tool_call_walkthrough.png", box: { x: 0.74, y: 0.85, w: 8.21, h: 4.62 } },
    { kind: "image", title: "Tools, SQLDatabaseToolkit (LangChain), MCP Server", src: "db_access_three_ways.png", box: { x: 0.76, y: 0.85, w: 8.34, h: 4.7 } },
    {
      kind: "explainer",
      title: "Routing with Function Calling",
      demo: M + "03_8_function_calling_routing.py",
      split: [1, 1.3],
      what: "Describe your functions to the model. For each message it picks one – and fills in the arguments – or answers without any. Your code runs it.",
      flow: [
        { icon: "FaCircleQuestion", label: "Message" },
        { icon: "FaRoute", label: "Model picks" },
        { icon: "FaWrench", label: "Code runs it" },
      ],
      why: [
        "The model never runs anything itself.",
        "Arguments come out typed: order_id is an integer.",
        "No match? It just replies.",
      ],
      exampleTitle: "Our run",
      trace:
`"Where is my order 103?"
   -> track_order({'order_id': 103})
"I want to send back order 104, I changed
 my mind. It came yesterday."
   -> start_return({'order_id': 104,
        'reason': 'Changed my mind'})
"The mouse from order 102 stopped clicking
 after two weeks. Please fix it."
   -> warranty_claim({'order_id': 102, ...})
"Thank you, you were very helpful!"
   -> no function: "You're welcome! ..."`,
      terms: "Each function is described with a name, a description and a JSON schema of its arguments: **tools=[{\"type\": \"function\", ...}]**.",
      takeaway: "The model picks the function and the arguments; your code runs it.",
    },
    {
      kind: "explainer",
      title: "An Agent over the Shop Database",
      demo: M + "03_9_shop_db_agent.py   (run ../10_mcp/10_1_create_database.py once first)",
      split: [1, 1.25],
      what: "The OpenAI Agents SDK turns a Python function into a tool with @function_tool, and runs the call-and-answer loop for you.",
      flow: [
        { icon: "FaCircleQuestion", label: "Question" },
        { icon: "FaWrench", label: "run_sql / get_order" },
        { icon: "FaComment", label: "Answer" },
      ],
      whyTitle: "Try asking",
      why: [
        "What is the status of order 103?  → get_order",
        "Which customers spent more than Rs 20,000? → run_sql",
        "Orders placed in November 2026?",
      ],
      exampleTitle: "03_9_shop_db_agent.py (condensed)",
      code:
`@function_tool
def run_sql(query: str) -> str:
    """Run one read-only SQLite SELECT ..."""
    conn = sqlite3.connect(
        f"file:{DB_PATH}?mode=ro", uri=True)
    ...

agent = Agent(name="Shop Assistant",
    model="gpt-4o-mini", instructions="Use the tools ...",
    tools=[run_sql, get_order])
Runner.run_sync(agent,
    "Which customers have spent more than Rs 20,000?")
# -> Asha Rao: Rs 65,799;  Rahul Sharma: Rs 24,999`,
      codeSize: 8.5,
      terms: "**mode=ro** opens the database read-only for real – a docstring alone doesn't stop a DELETE.",
      takeaway: "The model picks the tool and the arguments; your code runs it.",
    },
    {
      kind: "explainer",
      title: "Writing Good Tool Descriptions",
      demo: M + "03_9_shop_db_agent.py",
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
      exampleTitle: "run_sql in 03_9",
      code:
`@function_tool
def run_sql(query: str) -> str:
    """Run one read-only SQLite SELECT on the shop database
    and return the rows as text, one row per line. Tables:
      customers(id, name)
      orders(id, customer_id, product, amount, status,
             order_date)                                  ①
    Input: a single SELECT statement, e.g.
      SELECT product, SUM(amount) FROM orders GROUP BY product
      SELECT * FROM orders WHERE order_date LIKE '2026-11%' ②
    Returns "No rows" when nothing matches and "Error: ..."
    for invalid SQL. Fix the query and retry. Output stops at
    50 rows, so use LIMIT or aggregate.                   ③
    For one order's details, use get_order(order_id)
    instead.                                              ④
    """`,
      codeSize: 8.5,
      takeaway: "The description is the tool's instruction manual.",
    },
    {
      kind: "explainer",
      title: "Counting Tokens",
      demo: M + "03_10_counting_tokens.py",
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
        "Hindi needs about twice the tokens for the same message.",
      ],
      exampleTitle: "Our run",
      trace:
`'My wireless mouse stopped clicking.'
  6 tokens: 'My' | ' wireless' | ' mouse' |
            ' stopped' | ' clicking' | '.'

English   69 characters ->  13 tokens
Hindi     72 characters ->  25 tokens

2,000 English messages a day
  = 26,000 input tokens = $0.0039`,
      terms: "In code: **encoding = tiktoken.encoding_for_model(\"gpt-4o-mini\")**, then **len(encoding.encode(text))**.",
      takeaway: "Count first – tokens are both your budget and your limit.",
    },
    {
      kind: "explainer",
      title: "When the Conversation Gets Too Long",
      demo: M + "03_11_context_window_strategies.py",
      split: [1, 1.2],
      what: "Long chats and documents outgrow the context window. Keep the newest turns, summarise the old ones – or chunk a big document.",
      flow: [
        { icon: "FaScissors", label: "Keep the newest" },
        { icon: "FaFileLines", label: "Summarise the old" },
        { icon: "FaLayerGroup", label: "Chunk a document" },
      ],
      why: [
        "**Windowing:** free; old facts are lost.",
        "**Summarisation:** one extra call; keeps names and IDs.",
        "**Chunking:** one document bigger than the window.",
      ],
      exampleTitle: "Our run: 21 messages, 1,051 tokens",
      trace:
`"What is my name and my order number?"
Windowing (347 tokens):
  "I don't have access to personal
   information..."        <- turn 1 was cut
Summarisation (301 tokens):
  "Your name is Asha Rao, and your order
   number is 102."        <- kept
Chunking (692-token document, 3 chunks):
  Laptop 24, Mobile 12, Keyboard 12, Mouse 6`,
      terms: "In code: **trim_messages(..., strategy=\"last\")** for windowing; an LLM summary as a SystemMessage for summarisation.",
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
        "Start simple: 03_12 is a list of questions you re-run.",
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
      kind: "explainer",
      title: "A Small Benchmark",
      demo: M + "03_12_evaluating_output.py",
      split: [1, 1.35],
      what: "Five questions, each with a fact the answer must contain. Run them on two models and compare accuracy, speed and tokens.",
      flow: [
        { icon: "FaListCheck", label: "Test set" },
        { icon: "FaRobot", label: "Two models" },
        { icon: "FaChartColumn", label: "Compare" },
      ],
      whyTitle: "What we saw",
      why: [
        "Both models: 5/5 on our test set.",
        "Same tokens; speed differs a little per run.",
        "Equal quality? Pick the cheaper one.",
      ],
      exampleTitle: "Our run",
      right: [
        { type: "table", size: 10, widths: [1.5, 1.1, 1.3, 1.0], head: ["Model", "Accuracy", "s / answer", "Tokens"], rows: [
          ["gpt-4o-mini", "5/5", "1.09", "598"],
          ["gpt-4.1-mini", "5/5", "0.94", "598"],
        ] },
        { type: "code", size: 8.5, code:
`tests = [
  ("How long is the warranty on a mouse?", "6 months"),
  ("Is delivery free on a Rs 799 mouse?", "no"),
  ...]
passed = must_contain.lower() in answer.lower()` },
      ],
      terms: "Checking for one fact is crude but honest. Module 09 adds LLM judges and datasets in LangSmith.",
      takeaway: "Same tests, every model, every change.",
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: Prompting for the Library",
      demo: "03_llm_examples/03_13_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. Label messages (renew, fine, lost, reserve, other): zero vs few-shot.", "2. Extract a Pydantic object from Emma's waiver email.", "3. Route messages to renew_loan / pay_fine with function calling.", "4. Count the rules' tokens; cost for 1,000 questions a day."],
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
      title: "Module 03 Summary",
      subtitle: "What you built",
      built: [
        { tag: "API", title: "Three providers", text: "OpenAI, Anthropic (a shop persona) and a local Ollama model" },
        { tag: "prompt", title: "Prompting patterns", text: "Zero/few-shot, CoT, ToT and ReAct on the shop's cases" },
        { tag: "JSON", title: "Structured output", text: "JSON mode vs a Pydantic schema on Asha's email" },
        { tag: "tool", title: "Function calling", text: "Routing intent; an agent over shop.db" },
        { tag: "eval", title: "Tokens and quality", text: "tiktoken, context strategies, a small benchmark" },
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
