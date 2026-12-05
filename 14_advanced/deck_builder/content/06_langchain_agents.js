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
        { icon: "FaScrewdriverWrench", title: "Create and use tools", text: "@tool, StructuredTool, built-ins, Pydantic schemas" },
        { icon: "FaDatabase", title: "Connect agents to real systems", text: "our shop database, the web, a live UI" },
      ],
      agenda: [
        "Agent fundamentals and elements",
        "Custom tools: @tool and StructuredTool",
        "Pydantic: tool inputs and typed answers",
        "Built-in tools: Tavily, DuckDuckGo, Wikipedia, Python REPL",
        "A SQL agent and the agent loop",
        "Multi-step reasoning: chaining tools",
        "ReAct and plan-and-execute",
        "When tools fail: retry glitches, explain mistakes",
        "Streaming agent steps to a UI; AgentExecutor today",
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
      demo: M + "06_1_tool_calling.py   (run ../10_mcp/10_1_create_database.py once first)",
      split: [1, 1.3],
      what: "Make a function a tool with @tool, or StructuredTool for a function you already have. bind_tools hands tools to the model; it decides if it needs one.",
      flow: [
        { icon: "FaCode", label: "Function" },
        { icon: "FaTag", label: "@tool" },
        { icon: "FaLink", label: "bind_tools" },
      ],
      whyTitle: "Our run (shop.db)",
      why: [
        "\"Where is order 103?\" → get_order(103)",
        "\"Warranty on a mouse?\" → get_warranty_months → 6",
        "\"Hello!\" → no tool, just an answer.",
      ],
      exampleTitle: "06_1 (the core)",
      code:
`@tool
def get_order(order_id: int) -> str:
    """Look up one order by its number: product,
    amount, status and order date."""
    ...   # a SELECT on shop.db

warranty_tool = StructuredTool.from_function(
    func=warranty_months, name="get_warranty_months",
    description="How many months of warranty a product has.")

llm_with_tools = llm.bind_tools([get_order, warranty_tool])
ai_message = llm_with_tools.invoke(messages)
for call in ai_message.tool_calls:          # empty for "Hello!"
    result = tools[call["name"]].invoke(call["args"])`,
      codeSize: 8.5,
      takeaway: "A function + a good docstring = a tool.",
    },
    {
      kind: "explainer",
      title: "Pydantic: Safe Inputs, Typed Answers",
      demo: M + "06_2_tool_calling_pydantic.py",
      split: [1, 1.25],
      what: "A Pydantic model can describe a tool's inputs (with rules) and the shape of the agent's final answer.",
      flow: [
        { icon: "FaShieldHalved", label: "Check inputs" },
        { icon: "FaScrewdriverWrench", label: "Run tool" },
        { icon: "FaCubes", label: "Typed answer" },
      ],
      why: [
        "Bad input never reaches your function.",
        "The model sees the rules in the tool's schema.",
        "Your code gets fields, not a paragraph.",
      ],
      exampleTitle: "Our run: \"What's happening with my order 103?\"",
      code:
`class OrderInput(BaseModel):
    order_id: int = Field(ge=100, le=999)

@tool("get_order", args_schema=OrderInput)
def get_order(order_id: int) -> str: ...
# order 7 -> "Input should be greater than or equal to 100"

class OrderReply(BaseModel):
    order_id: int; product: str; amount: int
    status: str; reply_to_customer: str

answer = llm.with_structured_output(OrderReply).invoke(messages)
# order_id=103 product='Mobile' amount=24999 ...`,
      codeSize: 8.5,
      terms: "A **structured output agent**: tools first, then the final answer forced into a typed object.",
      takeaway: "Pydantic at both ends: what goes in, what comes out.",
    },
    {
      kind: "explainer",
      title: "Ready-Made Tools",
      demo: M + "06_3_built_in_tools.py   (Tavily needs TAVILY_API_KEY)",
      split: [1, 1.4],
      what: "LangChain ships tools you can use as they are. Each has a name and a description – that's what the model reads to choose.",
      whyTitle: "Good to know",
      why: [
        "Web search: Tavily is built for agents; DuckDuckGo needs no key.",
        "The REPL runs ANY code – only in a sandbox in production.",
        "PythonAstREPLTool returns the last value; PythonREPLTool only what you print().",
      ],
      exampleTitle: "Our run",
      right: [
        { type: "table", size: 9.5, widths: [1.2, 1.55, 2.25], head: ["Tool", "Called with", "Got back"], rows: [
          ["Tavily", "\"wireless mouse buying guide\"", "A guide's title and URL"],
          ["DuckDuckGo", "the same", "\"Our 2026 mouse buying guide covers...\""],
          ["Wikipedia", "\"Computer mouse\"", "\"A computer mouse ... is a hand-held pointing device...\""],
          ["Python REPL", "print(round(65000 / 799))", "81"],
        ] },
      ],
      terms: "Imports: **TavilySearch** (langchain_tavily), **DuckDuckGoSearchRun**, **WikipediaQueryRun** (langchain_community), **PythonREPLTool** (langchain_experimental).",
      takeaway: "Reach for a ready-made tool before writing your own.",
    },
    {
      kind: "explainer",
      title: "Talking to a Database",
      demo: M + "06_4_sql_database_toolkit_agent.py",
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
      exampleTitle: "Our run: \"Which customer has spent the most?\"",
      trace:
`sql_db_list_tables   -> customers, orders
sql_db_schema        -> customers
sql_db_schema        -> orders
sql_db_query_checker -> SELECT c.name,
     SUM(o.amount) ... JOIN ... GROUP BY
     ... ORDER BY total_spent DESC LIMIT 1
sql_db_query         -> runs it
Answer: Asha Rao, 65,799.0 - Laptop, Mouse`,
      terms: "This is the **SQLDatabaseToolkit**, on module 10's shop.db.",
      takeaway: "Four tools: list, read, check, run.",
    },
    {
      kind: "explainer",
      title: "The Agent Loop, in Our Own Code",
      demo: M + "06_4_sql_database_toolkit_agent.py",
      split: [1, 1.3],
      what: "The model only asks for tools. Our own few lines run them and feed the results back – until the model stops asking.",
      whyTitle: "Read it like this",
      why: [
        "No tool calls? That's the final answer – stop.",
        "Our code runs the tools, not the LLM.",
        "max_steps stops a confused agent looping forever.",
      ],
      exampleTitle: "run_agent() in 06_4",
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
      demo: M + "06_5_chaining_tools.py",
      split: [1, 1.2],
      what: "Some questions need several tools in a row, where each tool's answer is the next one's input.",
      flow: [
        { icon: "FaUser", label: "Name → orders" },
        { icon: "FaShieldHalved", label: "→ warranty" },
        { icon: "FaCalendarDays", label: "→ end date" },
      ],
      why: [
        "No single tool can answer the whole question.",
        "The model picks the next tool from the last result.",
        "parallel_tool_calls=False: one at a time, no guessing.",
      ],
      exampleTitle: "Our run: \"Is Asha Rao's mouse still under warranty?\"",
      trace:
`get_customer_orders('Asha Rao')
   -> [(101, 'Laptop', '2025-08-14'),
       (102, 'Mouse', '2026-11-20')]
get_warranty_months('Mouse') -> 6
warranty_end_date('2026-11-20', 6)
   -> 2027-05-20
Answer: still under warranty, until
        May 20, 2027.`,
      terms: "Without it, asking 06_1's tools about order 103 and its warranty at once, the model guessed \"Laptop\" before it knew the product.",
      takeaway: "One tool's output is the next tool's input.",
    },
    {
      kind: "explainer",
      title: "ReAct: Think, Act, Look",
      demo: M + "06_6_react_agent.py   (TAVILY_API_KEY)",
      split: [1, 1.3],
      what: "Before every action, the agent writes one sentence of reasoning. Then it calls a tool, reads the result, and thinks again.",
      flow: [
        { icon: "FaBrain", label: "Thought" },
        { icon: "FaScrewdriverWrench", label: "Action" },
        { icon: "FaEye", label: "Observation" },
      ],
      why: [
        "You can read why it did each step.",
        "Web search finds today's price; Python does the maths.",
        "Prices differ by seller – it gave a range.",
      ],
      exampleTitle: "Our run: mouse price vs our Rs 65,000 laptop",
      trace:
`[1] Thought: find the current price of the
    Logitech M331 mouse in India
[1] Action: tavily_search(...)
[2] Action: python_repl_ast('65000 / 845')
[2] Observation: 76.92307692307692
[2] Action: python_repl_ast('65000 / 1295')
[2] Observation: 50.19305019305019
ANSWER: Rs 845 on Amazon -> about 76 mice;
        Rs 1,295 on Flipkart -> about 50`,
      terms: "**ReAct** = **Re**ason + **Act**. Our tools: TavilySearch and PythonAstREPLTool, both built in.",
      takeaway: "Reason, act, observe – one step at a time.",
    },
    {
      kind: "explainer",
      title: "Two Ways to Organise the Loop",
      demo: M + "06_6_react_agent.py, " + M + "06_7_plan_and_execute.py",
      split: [1, 1.15],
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
      exampleTitle: "06_7, our run: mouse + keyboard < Rs 2,000?",
      trace:
`PLAN:
  1. Search the price of a Logitech M331 mouse
  2. Search the price of a Logitech K120 keyboard
  3. Add the prices together
  4. Compare the total to Rs 2,000
DOING 1 -> tavily_search: Rs 1,295
DOING 2 -> tavily_search: Rs 550
DOING 3 -> python_repl_ast: Rs 1,845
DOING 4 -> python_repl_ast: less
ANSWER: Rs 1,845 - less than Rs 2,000.`,
      takeaway: "Unknown path: ReAct. Long task: plan first.",
    },
    {
      kind: "explainer",
      title: "When Tools Fail",
      demo: M + "06_8_tool_errors.py",
      split: [1, 1.2],
      what: "Tools time out, or get bad arguments. Handle the two differently.",
      flow: [
        { icon: "FaRotateRight", label: "Glitch: retry" },
        { icon: "FaCommentDots", label: "Mistake: explain" },
      ],
      whyTitle: "Our run",
      why: [
        "\"wireless mice\" → \"Error: not a product name. Use exactly one of [...]\"",
        "The model fixed its call: check_stock('Mouse').",
        "Two timeouts – retried quietly; then \"25 in stock\".",
      ],
      exampleTitle: "The two defences",
      code:
`# 1. retry a glitch, 3 tries, 1 second apart
@retry(retry=retry_if_exception_type(Timeout),
       stop=stop_after_attempt(3), wait=wait_fixed(1))
def fetch_stock(product): ...

# 2. explain a bad argument, so the model can fix it
@tool
def check_stock(product: str) -> str:
    """How many of a product are in stock."""
    if product not in STOCK:
        return (f"Error: '{product}' is not a product name. "
                f"Use exactly one of {list(STOCK)}.")
    return f"{fetch_stock(product)} in stock"`,
      codeSize: 8.5,
      takeaway: "Retry glitches; explain mistakes; always keep a step limit.",
    },
    {
      kind: "explainer",
      title: "Showing the Steps Live in a UI",
      demo: "streamlit run " + M + "06_9_streaming_steps_ui.py",
      split: [1, 1.3],
      what: "Users wait less when they see the agent working. agent.stream() hands over each step as soon as it is done; Streamlit draws it.",
      flow: [
        { icon: "FaScrewdriverWrench", label: "Tool call" },
        { icon: "FaFileLines", label: "Tool result" },
        { icon: "FaCircleCheck", label: "Answer" },
      ],
      why: [
        "create_react_agent runs the loop for us.",
        "stream_mode=\"updates\": one update per step.",
        "Our run: orders → warranty 6 → \"still under warranty\".",
      ],
      exampleTitle: "06_9 (the core)",
      code:
`agent = create_react_agent(llm, tools, prompt=...)

for update in agent.stream(
        {"messages": [("user", question)]},
        {"recursion_limit": 10}, stream_mode="updates"):
    for node, changes in update.items():
        message = changes["messages"][-1]
        if node == "agent" and message.tool_calls:
            st.info(f"Calling {message.tool_calls[0]['name']}")
        elif node == "tools":
            st.write(f"Result: {message.content}")
        else:
            st.success(message.content)`,
      codeSize: 8.5,
      takeaway: "Stream the steps – users trust what they can watch.",
    },
    {
      kind: "explainer",
      title: "What About AgentExecutor?",
      demo: "Concept",
      split: [1, 1.3],
      what: "Older courses start with LangChain's AgentExecutor. It's legacy now (LangChain 1.0 moved it to langchain-classic); every setting it had has a modern home.",
      why: [
        "It hides the loop – the one thing you need to debug.",
        "You've built each setting yourself in 06_4–06_8.",
        "Its successor is LangGraph (Modules 07–08).",
      ],
      whyTitle: "Why we skip it",
      exampleTitle: "AgentExecutor setting → today",
      right: [
        { type: "table", size: 9.5, widths: [1.9, 3.1], head: ["AgentExecutor", "What we use"], rows: [
          ["AgentExecutor(agent, tools)", "create_react_agent(llm, tools) – 06_9"],
          ["max_iterations=5", "max_steps in our loop; recursion_limit"],
          ["early_stopping_method", "return \"Stopped: ...\" after max_steps"],
          ["handle_parsing_errors=True", "send the error back as a ToolMessage – 06_8"],
          ["verbose=True", "print each call; stream_mode=\"updates\""],
        ] },
      ],
      takeaway: "Learn the loop yourself, then use LangGraph.",
    },
    // Practice on the second case study (WorldReads Library). No solution in the repo.
    {
      kind: "explainer",
      title: "Exercise: A Library Agent",
      demo: "06_langchain_agents/06_10_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Practise this module on our second case study: WorldReads Library – members, books, loans and fines (data in library_case/).",
      whyTitle: "Your problems",
      why: ["1. Tools: find_book, member_loans, fine_for (Pydantic input).", "2. \"How much does Emma owe?\" – chain the tools, max 6 steps.", "3. Unknown title: return an error the model can fix.", "4. SQL toolkit: which books are out, and who has them?"],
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
      title: "Module 06 Summary",
      subtitle: "What you built",
      built: [
        { tag: "tool", title: "Custom tools", text: "@tool, StructuredTool, Pydantic inputs and answers" },
        { tag: "SQL", title: "A SQL agent", text: "Questions in English over shop.db" },
        { tag: "react", title: "A ReAct agent", text: "Web search plus a Python REPL" },
        { tag: "plan", title: "Plan-and-execute", text: "A Pydantic plan, a ReAct loop per step" },
        { tag: "fail", title: "Failure handling", text: "Retry glitches, explain bad arguments" },
        { tag: "UI", title: "Live steps in a UI", text: "create_react_agent streamed into Streamlit" },
      ],
      takeaways: [
        "The LLM requests tool calls; a few lines of our own loop run them",
        "A clear docstring and schema make a tool usable",
        "ReAct for open paths, plan-and-execute for long tasks",
        "Chain tools when one output is the next one's input",
        "Restrict what tools can do (read-only DB, sandboxed REPL)",
      ],
      next: "Module 07: LangGraph",
    },
  ],
};
