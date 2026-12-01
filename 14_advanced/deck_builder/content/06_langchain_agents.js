const M = "06_langchain_agents/";

module.exports = {
  section: "Module 06 – LangChain Agents and Tools",
  slides: [
    {
      kind: "opener",
      eyebrow: "Module 06",
      title: "LangChain Agents and Tool Use",
      subtitle: "Agents that reason, pick tools, act and observe – and the loop that drives them, in our own code",
      goals: [
        { icon: "FaRobot", title: "Explain what makes an agent", text: "perception, reasoning, action, observation" },
        { icon: "FaShapes", title: "Use ReAct and plan-and-execute", text: "and know when each one fits" },
        { icon: "FaScrewdriverWrench", title: "Create and bind custom tools", text: "@tool, bind_tools and Pydantic schemas" },
        { icon: "FaDatabase", title: "Connect agents to real systems", text: "the agent loop, SQL databases, chained tools" },
      ],
      agenda: [
        "Agent fundamentals and elements",
        "Tool calling and custom tools",
        "Tools with Pydantic schemas",
        "SQLDatabaseToolkit agents",
        "The agent loop, in our own code",
        "Multi-step reasoning: chaining tools",
        "The ReAct pattern",
        "The plan-and-execute pattern",
        "When tools fail: retries, fallbacks, circuit breakers",
      ],
    },
    {
      kind: "explainer",
      title: "What Makes an Agent?",
      demo: "Concept",
      what: "A chatbot answers. An agent works towards a goal: it looks, thinks, acts with a tool, checks the result – and repeats until done.",
      flow: [
        { icon: "FaEye", label: "Look" },
        { icon: "FaBrain", label: "Think" },
        { icon: "FaScrewdriverWrench", label: "Act" },
        { icon: "FaMagnifyingGlassChart", label: "Check" },
      ],
      whyTitle: "Each step asks",
      why: [
        "**Look:** what's in front of me? (request, documents, results)",
        "**Think:** what's the goal? which tool next?",
        "**Act:** search, query, email, run code.",
        "**Check:** did it work? am I done?",
      ],
      exampleTitle: "\"Book me a cheaper flight to Pune\"",
      trace:
`Look:  current booking Rs 6,200
Think: search for cheaper flights
Act:   search_flights("Pune", date)
Check: one at Rs 4,900 - cheaper
Act:   rebook(flight_id)
Check: confirmed - goal reached, stop`,
      takeaway: "An agent loops until the goal is reached.",
    },

    // ---------------------------------------------------------------- tools
    { kind: "image", src: "ai_tool_system.png", alt: "AI tool system at a glance", demo: M + "06_1_tool_calling.py" },
    {
      kind: "explainer",
      title: "Tools in LangChain",
      demo: "06_langchain_agents/06_1_tool_calling.py, 06_langchain_agents/06_2_tool_calling_pydantic.py",
      split: [1, 1.25],
      what: "Write a Python function, add @tool, and hand it to the model with bind_tools.",
      flow: [
        { icon: "FaCode", label: "Function" },
        { icon: "FaTag", label: "@tool" },
        { icon: "FaLink", label: "bind_tools" },
      ],
      why: [
        "The model reads the name, docstring, arguments.",
        "Pydantic limits the arguments (1–10).",
        "with_structured_output shapes the answer.",
      ],
      exampleTitle: "06_1 and 06_2",
      code:
`@tool
def search_wikipedia(topic: str) -> str:
    """Look up a topic on Wikipedia."""
    ...
llm_with_tools = llm.bind_tools([search_wikipedia])

# 06_2: check the arguments with Pydantic
class SearchWikipediaInput(BaseModel):
    topic: str = Field(description="Article name")
    sentences: int = Field(default=4, ge=1, le=10)

@tool("search_wikipedia", args_schema=SearchWikipediaInput)
def search_wikipedia(topic, sentences=4) -> str: ...`,
      takeaway: "A function + a good docstring = a tool.",
    },
    {
      kind: "explainer",
      title: "Talking to a Database",
      demo: "03_llm_examples/03_8_create_sales_db.py → 06_langchain_agents/06_3_sql_database_toolkit_agent.py",
      what: "LangChain's SQL toolkit gives the agent four ready-made tools. It looks at the tables, writes the SQL, runs it, and fixes it if it fails.",
      flow: [
        { icon: "FaTableList", label: "List tables" },
        { icon: "FaSitemap", label: "Read schema" },
        { icon: "FaPlay", label: "Run SQL" },
      ],
      why: [
        "Ask in English, get an answer from the data.",
        "A checker tool catches bad SQL before it runs.",
        "Use a read-only database user – an LLM can write DELETE too.",
      ],
      exampleTitle: "\"Which product earned the most?\"",
      trace:
`sql_db_list_tables    -> sales
sql_db_schema         -> product, quantity,
                         revenue, sale_date
sql_db_query_checker  -> SQL looks fine
sql_db_query          -> SELECT product,
                         SUM(revenue) ...
Answer: the top product and its total`,
      terms: "This is the **SQLDatabaseToolkit**.",
      takeaway: "Four tools: list, read, check, run.",
    },
    {
      kind: "explainer",
      title: "The Agent Loop, in Our Own Code",
      demo: "06_langchain_agents/06_3_sql_database_toolkit_agent.py, 06_3_2_sql_agent_prebuilt.py",
      split: [1, 1.3],
      what: "The model only asks for tools. Our own few lines run them and feed the results back – until the model stops asking.",
      flow: [
        { icon: "FaRobot", label: "Ask the LLM" },
        { icon: "FaWrench", label: "Run its tools" },
        { icon: "FaRotateRight", label: "Feed back" },
      ],
      whyTitle: "Read it like this",
      why: [
        "No tool calls? That's the final answer – stop.",
        "Our code runs the tools, not the LLM.",
        "max_steps stops a confused agent looping forever.",
      ],
      exampleTitle: "run_agent() in 06_3 (simplified)",
      code:
`for _ in range(max_steps):
    ai_message = llm_with_tools.invoke(messages)
    messages.append(ai_message)

    if not ai_message.tool_calls:
        return ai_message.content          # done

    for call in ai_message.tool_calls:
        tool = tools_by_name[call["name"]]
        result = tool.invoke(call["args"])
        messages.append(ToolMessage(str(result),
                                    tool_call_id=call["id"]))`,
      terms: "06_3_2 does the same with LangGraph's ready-made agent.",
      takeaway: "The LLM asks; your loop runs the tools.",
    },
    {
      kind: "explainer",
      title: "Chaining Tools",
      demo: "06_langchain_agents/06_4_chaining_tool_outputs.py, 06_5_chaining_tool_outputs_flask.py",
      what: "Some questions need several tools in a row, where each tool's answer is the next one's input.",
      flow: [
        { icon: "FaLocationDot", label: "City → map point" },
        { icon: "FaCloudSun", label: "→ weather" },
        { icon: "FaShirt", label: "→ what to wear" },
      ],
      why: [
        "No single tool can answer the whole question.",
        "06_4 runs it twice: the agent decides, then hard-coded.",
        "06_5 puts a Flask page on the hard-coded version.",
      ],
      exampleTitle: "\"What should I wear outside today in Tokyo?\"",
      trace:
`geocode_city("Tokyo")
  -> 35.68, 139.69
get_current_weather(35.68, 139.69)
  -> live weather, e.g. 12 C, light rain
recommend_clothing(12 C, rain)
  -> a warm jacket and an umbrella
find_nearby_places(35.68, 139.69)
  -> indoor ideas for a rainy day`,
      takeaway: "One tool's output is the next tool's input.",
    },
    {
      kind: "explainer",
      title: "Two Ways to Organise the Loop",
      demo: "06_langchain_agents/06_6_react_agent_web_search_python.py, 06_7_plan_and_execute_agent.py",
      split: [1, 1.1],
      what: "Decide one step at a time (ReAct), or write the whole plan first and then work through it (plan-and-execute).",
      flow: [
        { icon: "FaShoePrints", label: "Step by step" },
        { icon: "FaListOl", label: "Plan first" },
      ],
      whyTitle: "Pick by asking",
      why: [
        "Path unknown? → **ReAct**: each result decides the next step.",
        "Long, structured task? → **Plan-and-execute**.",
        "Both use the same bind_tools loop underneath.",
      ],
      exampleTitle: "Side by side",
      right: [
        { type: "table", size: 10.5, widths: [1.1, 1.75, 1.75], head: ["", "ReAct", "Plan-and-execute"], rows: [
          ["Plan", "None – step by step", "Made once, up front"],
          ["Each step", "Thought → Action → Look", "A small ReAct loop"],
          ["Demo", "Web search + run_python", "Pydantic Plan, then steps"],
          ["Good for", "Open questions", "Long tasks"],
        ] },
      ],
      takeaway: "Unknown path: ReAct. Long task: plan first.",
    },
    {
      kind: "explainer",
      title: "When Tools Fail",
      demo: "06_langchain_agents/06_8_tool_errors_and_retries.py",
      split: [1, 1.15],
      what: "Tools time out, get bad arguments, or stay down. Handle each kind differently – from inside the tool out to the loop.",
      whyTitle: "Four kinds of failure",
      why: [
        "**Brief glitch** (timeout, 429): retry quietly.",
        "**Bad arguments:** return the error so the LLM fixes them.",
        "**Model down:** retry, then switch to a backup model.",
        "**Keeps failing:** stop calling it (circuit breaker).",
      ],
      exampleTitle: "The code",
      code:
`# 1. retry brief glitches inside the tool
@retry(retry=retry_if_exception_type(TransientError),
       stop=stop_after_attempt(4), wait=wait_exponential())
def fetch_rate(currency): ...

# 2. explain bad arguments
raise ValueError(f"'{code}' is not an ISO code. "
                 f"Use one of {sorted(RATES)}")

# 3. retry the model, then fall back
llm = primary.with_retry(stop_after_attempt=3) \\
             .with_fallbacks([backup])`,
      terms: "In the demo: two timeouts retried silently; the shipping API fails twice and the third country is never tried.",
      takeaway: "Retry glitches, explain mistakes, stop what stays broken.",
    },
    {
      kind: "explainer",
      title: "Why Not AgentExecutor?",
      demo: "Concept",
      split: [1, 1.15],
      what: "Older courses start with LangChain's AgentExecutor. This one doesn't – on purpose.",
      why: [
        "It's legacy: LangChain 1.0 moved it to langchain-classic.",
        "It hides the loop – the one thing you need to debug.",
        "Its successor is LangGraph (Modules 07–08).",
      ],
      whyTitle: "Why we skip it",
      exampleTitle: "What older tutorials show",
      code:
`agent = create_tool_calling_agent(llm, tools, prompt)
executor = AgentExecutor(agent=agent, tools=tools,
                         max_iterations=5,
                         handle_parsing_errors=True)
executor.invoke({"input": question})`,
      terms: "max_iterations, error handling, stopping early – you've now built each of these yourself.",
      takeaway: "Learn the loop yourself, then use LangGraph.",
    },
    {
      kind: "summary",
      title: "Module 06 Summary",
      subtitle: "What you built",
      built: [
        { tag: "react", title: "A ReAct agent", text: "Web search plus a run_python tool" },
        { tag: "plan", title: "Plan-and-execute", text: "A Pydantic plan, a ReAct loop per step" },
        { tag: "tool", title: "Custom tools", text: "@tool, bind_tools and Pydantic schemas" },
        { tag: "SQL", title: "A SQL agent", text: "Questions over the sales database" },
        { tag: "fail", title: "Failure handling", text: "Retries, fallbacks and a circuit breaker" },
      ],
      takeaways: [
        "The LLM requests tool calls; a few lines of our own loop run them",
        "A clear docstring and schema make a tool usable",
        "ReAct for open paths, plan-and-execute for long tasks",
        "Chain tools when one output is the next one's input",
        "Restrict what tools can do (read-only DB, allow-lists)",
      ],
      next: "Module 07: LangGraph",
    },
  ],
};
