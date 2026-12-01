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
        "When tools fail: retry glitches, explain mistakes",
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
      what: "Write a Python function, add @tool, and hand it to the model with bind_tools. The model decides whether it needs it.",
      flow: [
        { icon: "FaCode", label: "Function" },
        { icon: "FaTag", label: "@tool" },
        { icon: "FaLink", label: "bind_tools" },
      ],
      whyTitle: "Our run (06_1)",
      why: [
        "Eiffel Tower? → search_wikipedia, twice.",
        "\"What is 2 * 2?\" → no tool, just \"4\".",
        "06_2: Pydantic checks inputs and shapes the answer.",
      ],
      exampleTitle: "06_1 (the core)",
      code:
`@tool
def search_wikipedia(topic: str) -> str:
    """Look up a topic on Wikipedia. Input: an article
    name such as 'Eiffel Tower', not a question."""
    ...
llm_with_tools = llm.bind_tools([search_wikipedia])

ai_message = llm_with_tools.invoke(messages)
for call in ai_message.tool_calls:          # empty for 2*2
    result = search_wikipedia.invoke(call["args"])
    messages.append(ToolMessage(content=result,
                                tool_call_id=call["id"]))`,
      takeaway: "A function + a good docstring = a tool.",
    },
    {
      kind: "explainer",
      title: "Talking to a Database",
      demo: "03_llm_examples/03_8_create_sales_db.py → 06_langchain_agents/06_3_sql_database_toolkit_agent.py",
      what: "LangChain's SQL toolkit gives the agent four ready-made tools. It looks at the tables, writes the SQL, checks it, and runs it.",
      flow: [
        { icon: "FaTableList", label: "List tables" },
        { icon: "FaSitemap", label: "Read columns" },
        { icon: "FaPlay", label: "Check + run SQL" },
      ],
      why: [
        "Ask in English, get an answer from the data.",
        "The checker catches bad SQL before it runs.",
        "Use a read-only database user – an LLM can write DELETE too.",
      ],
      exampleTitle: "Our run: \"Which product earned the most?\"",
      trace:
`sql_db_list_tables    -> sales
sql_db_schema         -> sales columns
sql_db_query_checker  -> SELECT product_name,
                         SUM(revenue) ... LIMIT 1
sql_db_query          -> runs it
Answer: the Laptop, $1,350,000.00`,
      terms: "This is the **SQLDatabaseToolkit**.",
      takeaway: "Four tools: list, read, check, run.",
    },
    {
      kind: "explainer",
      title: "The Agent Loop, in Our Own Code",
      demo: "06_langchain_agents/06_3_sql_database_toolkit_agent.py, 06_3_2_sql_agent_prebuilt.py",
      split: [1, 1.3],
      what: "The model only asks for tools. Our own few lines run them and feed the results back – until the model stops asking.",
      whyTitle: "Read it like this",
      why: [
        "No tool calls? That's the final answer – stop.",
        "Our code runs the tools, not the LLM.",
        "max_steps stops a confused agent looping forever.",
        "06_3_2: create_react_agent does this loop for you.",
      ],
      exampleTitle: "run_agent() in 06_3",
      code:
`def run_agent(question, max_steps=8):
    messages = [SystemMessage(...), HumanMessage(question)]
    for _ in range(max_steps):              # always stop
        ai_message = llm_with_tools.invoke(messages)
        messages.append(ai_message)
        if not ai_message.tool_calls:       # final answer
            return ai_message.content
        for call in ai_message.tool_calls:
            result = tools_by_name[call["name"]].invoke(call["args"])
            messages.append(ToolMessage(content=str(result),
                                        tool_call_id=call["id"]))
    return "Stopped: no answer after max_steps."`,
      codeSize: 8.5,
      takeaway: "The LLM asks; your loop runs the tools.",
    },
    {
      kind: "explainer",
      title: "Chaining Tools",
      demo: "06_langchain_agents/06_4_chaining_tools.py",
      what: "Some questions need several tools in a row, where each tool's answer is the next one's input.",
      flow: [
        { icon: "FaLocationDot", label: "City → coordinates" },
        { icon: "FaCloudSun", label: "→ weather" },
        { icon: "FaShirt", label: "→ what to wear" },
      ],
      why: [
        "No single tool can answer the whole question.",
        "The model picks the next tool from the last result.",
        "Weather from Open-Meteo: free, no key.",
      ],
      exampleTitle: "Our run: \"What should I wear in Tokyo today?\"",
      trace:
`find_coordinates(Tokyo)      -> 35.6895,139.69171
get_weather(35.6895,139.69171) -> 13.1 C
what_to_wear(13.1)           -> a light jacket
Answer: wear a light jacket.`,
      takeaway: "One tool's output is the next tool's input.",
    },
    {
      kind: "explainer",
      title: "Two Ways to Organise the Loop",
      demo: "06_langchain_agents/06_5_react_agent.py, 06_6_plan_and_execute.py",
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
          ["Demo", "Japan's population ÷ 47", "Same question, planned first"],
          ["Good for", "Open questions", "Long tasks"],
        ] },
      ],
      takeaway: "Unknown path: ReAct. Long task: plan first.",
    },
    {
      kind: "explainer",
      title: "When Tools Fail",
      demo: "06_langchain_agents/06_7_tool_errors.py",
      split: [1, 1.2],
      what: "Tools time out, or get bad arguments. Handle the two differently.",
      flow: [
        { icon: "FaRotateRight", label: "Glitch: retry" },
        { icon: "FaCommentDots", label: "Mistake: explain" },
      ],
      whyTitle: "Our run",
      why: [
        "Two timeouts – retried quietly; the model never saw them.",
        "\"euros\" → \"Error: not a currency code. Use EUR…\"",
        "Then: 120 EUR = 12,306.98 INR.",
      ],
      exampleTitle: "The two defences",
      code:
`# 1. retry a glitch, 3 tries, 1 second apart
@retry(retry=retry_if_exception_type(Timeout),
       stop=stop_after_attempt(3), wait=wait_fixed(1))
def fetch_rate(code): ...

# 2. explain a bad argument, so the model can fix it
@tool
def convert_currency(amount, from_code, to_code):
    for code in (from_code, to_code):
        if code not in RATES:
            return (f"Error: '{code}' is not a currency code. "
                    f"Use one of {list(RATES)}")
    ...`,
      codeSize: 8.5,
      takeaway: "Retry glitches; explain mistakes; always keep a step limit.",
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
        { tag: "fail", title: "Failure handling", text: "Retry glitches, explain bad arguments" },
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
