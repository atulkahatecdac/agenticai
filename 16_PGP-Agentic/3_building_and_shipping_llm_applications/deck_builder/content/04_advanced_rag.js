const M = "04_advanced_rag/";

module.exports = {
  section: "Session 4 – Advanced RAG",
  slides: [
    {
      kind: "opener",
      eyebrow: "Session 4",
      title: "Advanced RAG: Hybrid, Re-ranking, Agentic",
      subtitle: "When plain search misses, fix the search – or let the LLM decide what to look up",
      goals: [
        { icon: "FaShuffle", title: "Combine keywords and meaning", text: "hybrid search with BM25 + vectors" },
        { icon: "FaRankingStar", title: "Re-rank the results", text: "a second, more careful look" },
        { icon: "FaPenToSquare", title: "Search with better questions", text: "multi-query and HyDE" },
        { icon: "FaRobot", title: "Let the LLM drive", text: "agentic RAG and corrective RAG" },
      ],
      agenda: [
        "Where plain RAG goes wrong",
        "Hybrid search: keywords + meaning",
        "Re-ranking with a cross-encoder",
        "Multi-query: ask several ways",
        "HyDE: search with a made-up answer",
        "Agentic RAG: the LLM picks the tools",
        "Corrective RAG: check, then retry",
        "Exercise: better library search",
      ],
    },
    {
      kind: "explainer",
      title: "Where Plain RAG Goes Wrong",
      demo: "Concept",
      what: "Plain RAG searches once, with the customer's exact words, and trusts whatever comes back. Each step can fail.",
      whyTitle: "Typical failures – and this session's fixes",
      why: [
        "Exact words missed (\"Notify Me\") → hybrid search",
        "Right text ranked 4th → re-ranking",
        "Odd wording → multi-query, HyDE",
        "Needs two lookups → agentic RAG",
        "Nothing useful found → corrective RAG",
      ],
      exampleTitle: "One search, no second chance",
      trace:
`question --> search once --> top 3 --> LLM
              (exact words)   (trusted
                               blindly)`,
      takeaway: "Each fix targets one way search fails.",
    },
    {
      kind: "explainer",
      title: "Hybrid Search: Keywords + Meaning",
      demo: M + "04_1_hybrid_search.py",
      split: [1, 1.15],
      what: "Keyword search is great at exact words; vector search at meaning. Run both, then merge the two rankings.",
      flow: [
        { icon: "FaFont", label: "Keywords (BM25)" },
        { icon: "FaCubes", label: "Meaning (vectors)" },
        { icon: "FaCodeMerge", label: "Merge ranks" },
      ],
      why: [
        "\"Notify Me\": only keyword search gets it first.",
        "\"Paytm or GPay\": only meaning gets it.",
        "Hybrid gets both right.",
      ],
      exampleTitle: "Top result of each method",
      trace:
`"What does the Notify Me button do?"
  vector:  How do I know my order is confirmed?
  keyword: When will an out-of-stock item be back?
  hybrid:  When will an out-of-stock item be back?

"Do you take Paytm or GPay?"
  vector:  What payment methods do you accept?
  keyword: Can I split a payment across two methods?
  hybrid:  What payment methods do you accept?`,
      terms: "**BM25** scores word matches. Merge with **Reciprocal Rank Fusion**: each list gives 1 ÷ (60 + position).",
      takeaway: "Two searches, one merged list.",
    },
    {
      kind: "explainer",
      title: "Merging Two Rankings",
      demo: M + "04_1_hybrid_search.py",
      split: [1, 1.3],
      what: "Keyword scores and vector distances are on different scales, so we merge positions instead: a high place in either list earns points.",
      whyTitle: "Why positions",
      why: [
        "No need to make the scores comparable.",
        "Top of one list beats middle of both.",
        "60 is the usual constant; it softens the gaps.",
      ],
      exampleTitle: "Reciprocal Rank Fusion",
      code:
`fused = {}
for ranking in [vector_ranking, keyword_ranking]:
    for position, i in enumerate(ranking):
        fused[i] = fused.get(i, 0) + 1 / (60 + position)

best = sorted(fused, key=lambda i: -fused[i])`,
      takeaway: "Add up points for every list a record appears in.",
    },
    {
      kind: "explainer",
      title: "Re-ranking: A Second, Careful Look",
      demo: M + "04_2_reranking.py",
      split: [1, 1.2],
      what: "Vector search compares two separate vectors – fast but rough. A re-ranker reads the question and each candidate together, and scores the pair.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Find 10 (fast)" },
        { icon: "FaRankingStar", label: "Re-rank (careful)" },
        { icon: "FaListOl", label: "Keep top 3" },
      ],
      why: [
        "Vector search: wide net, high recall.",
        "Re-ranker: right order, high precision.",
        "Free, local: ~150 MB download once.",
      ],
      exampleTitle: "\"The keyboard I got has a stuck key\"",
      trace:
`Vector search top 3:
  - How do I reset my password?
  - How do I delete my account?
  - I received the wrong item

After re-ranking, top 3:
  - I received a damaged product ...
  - I received the wrong item ...
  - How do I return a product? ...`,
      terms: "The re-ranker is a **cross-encoder**: `mixedbread-ai/mxbai-rerank-xsmall-v1`.",
      takeaway: "Cast a wide net, then sort it carefully.",
    },
    { kind: "image", title: "Vector Search vs Re-ranker", src: "reranker_bi_vs_cross_encoder.png", demo: M + "04_2_reranking.py", alt: "Stage 1 vector search for recall, stage 2 cross-encoder re-ranker for precision" },
    {
      kind: "explainer",
      title: "Multi-Query: Ask Several Ways",
      demo: M + "04_3_multi_query.py",
      split: [1, 1.2],
      what: "One wording can miss the right record. The LLM writes three other versions of the question; we search with all of them and keep everything found.",
      flow: [
        { icon: "FaComment", label: "One question" },
        { icon: "FaClone", label: "LLM: 3 versions" },
        { icon: "FaLayerGroup", label: "Search all, merge" },
      ],
      why: [
        "Covers words the customer didn't use.",
        "Finds the return question too.",
        "Costs one small LLM call and a few searches.",
      ],
      exampleTitle: "\"The mouse I ordered came smashed, what now?\"",
      trace:
`One search finds:
  - I received a damaged product
  - Why was my order cancelled?

The LLM's versions:
  - I received a damaged mouse; what should I do?
  - The mouse I ordered arrived broken ...
  - What should I do about the smashed mouse ...

All searches together find:
  - I received a damaged product
  - Why was my order cancelled?
  - How do I contact customer support?
  - How do I return a product?`,
      takeaway: "More ways of asking, more chances to find it.",
    },
    {
      kind: "explainer",
      title: "HyDE: Search with a Made-up Answer",
      demo: M + "04_4_hyde.py",
      split: [1, 1.2],
      what: "A short question and a policy sentence look different, even when they match. The LLM first writes a guess at the answer – and we search with the guess.",
      flow: [
        { icon: "FaComment", label: "Question" },
        { icon: "FaWandMagicSparkles", label: "LLM guesses answer" },
        { icon: "FaMagnifyingGlass", label: "Search with guess" },
      ],
      why: [
        "The guess sounds like a policy, so it lands near one.",
        "The guess is never shown to the customer.",
        "Found: the liquid-damage rule.",
      ],
      exampleTitle: "\"Spilled tea on my laptop - free fix?\"",
      trace:
`Search with the question:
  - Laptops have a 2-year warranty from delivery.
  - To make a warranty claim, reply to your ...

Made-up answer: "Unfortunately, our policy does not
  cover liquid damage repairs; ..."

Search with the made-up answer:
  - Physical damage, liquid damage and damage from
    a power surge are not covered by the warranty.`,
      terms: "**HyDE** = Hypothetical Document Embeddings.",
      takeaway: "Search with what the answer might look like.",
    },
    { kind: "image", title: "Plain RAG vs Agentic RAG", src: "traditional_vs_agentic_rag.png", demo: "Concept", alt: "Traditional RAG retrieves once; agentic RAG lets an agent decide to retrieve, use tools and check if it has enough" },
    {
      kind: "explainer",
      title: "Agentic RAG: The LLM Picks the Tools",
      demo: M + "04_5_agentic_rag.py",
      split: [1, 1.2],
      what: "Give the LLM tools – search the policy, look up an order – and let it decide which to call, how often, and when it knows enough.",
      flow: [
        { icon: "FaRobot", label: "LLM decides" },
        { icon: "FaToolbox", label: "Calls a tool" },
        { icon: "FaRotate", label: "Until it can answer" },
      ],
      why: [
        "Asha's question needs her order AND the policy.",
        "Plain RAG can't look up order 102.",
        "A step limit (5) stops endless loops.",
      ],
      exampleTitle: "Asha asks about order 102",
      trace:
`Asha: I'm Asha. Can I still return order 102?
      How long until I get my money?

Tool call: get_order({'order_id': '102'})
Tool call: search_policy({'query': 'returns'})

Answer: You can still return order 102, as it was
delivered on 20 Nov 2026. To start the return, open
My Orders, select the order, and click Return.
Your refund will be processed within 5 to 7 working
days after the returned product is inspected.`,
      terms: "This uses **tool calling** (function calling): the model returns which function to run and with what.",
      takeaway: "Let the model decide what to look up.",
    },
    {
      kind: "explainer",
      title: "The Agent Loop",
      demo: M + "04_5_agentic_rag.py",
      split: [1, 1.35],
      what: "Our code runs the loop: ask the model, run any tool it asks for, send back the result, repeat – until it answers in plain text.",
      whyTitle: "Look for",
      why: [
        "tools=: a description of each function.",
        "reply.tool_calls: what the model wants to run.",
        "role \"tool\": the result goes back in.",
      ],
      exampleTitle: "At most 5 rounds",
      code:
`for step in range(5):
    reply = client.chat.completions.create(
        model="gpt-4o-mini", messages=messages,
        tools=tools).choices[0].message
    if not reply.tool_calls:
        print(reply.content)          # final answer
        break
    messages.append(reply)
    for call in reply.tool_calls:
        args = json.loads(call.function.arguments)
        result = (search_policy(**args)
                  if call.function.name == "search_policy"
                  else get_order(**args))
        messages.append({"role": "tool",
            "tool_call_id": call.id, "content": result})`,
      codeSize: 8.5,
      takeaway: "Ask, run the tool, send back the result, repeat.",
    },
    {
      kind: "explainer",
      title: "Corrective RAG: Check, Then Retry",
      demo: M + "04_6_corrective_rag.py",
      split: [1, 1.25],
      what: "After searching, the LLM grades each found sentence: does it help? If none does, rewrite the question and search again. Still nothing – say so.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Search" },
        { icon: "FaListCheck", label: "Grade each" },
        { icon: "FaRotateRight", label: "Rewrite, retry" },
      ],
      why: [
        "Customer words rarely match policy words.",
        "Grading stops off-topic text reaching the answer.",
        "Two tries, then an honest \"don't know\".",
      ],
      exampleTitle: "Two customers",
      trace:
`"...scroll wheel is wobbly from day one, will you fix it?"
  Attempt 1: searched the message -> 0 of 3 help
  Attempt 2: "Mouse scroll wheel warranty and repair
             policy." -> 1 of 3 help
  Answer: ... within the 6-month warranty period, it is
          eligible for repair or replacement.

"Can I pick up my order from your Nashik warehouse?"
  Attempt 1: -> 0 of 3 help
  Attempt 2: "Order pickup policy Nashik warehouse"
             -> 0 of 3 help
  Answer: Sorry, I couldn't find that in our policy.`,
      takeaway: "Don't trust the search blindly – check it.",
    },
    {
      kind: "explainer",
      title: "Exercise: Better Library Search",
      demo: M + "04_7_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Use this session's tools on the WorldReads Library.",
      whyTitle: "Your problems",
      why: [
        "1. \"OPAC\": BM25, vectors or hybrid?",
        "2. Re-rank results for \"my kid wants more books\".",
        "3. Multi-query \"Can I keep the book longer?\".",
        "4. An agent with search_rules and get_member.",
      ],
      exampleTitle: "Members in the starter file",
      trace:
`Today: 5 Dec 2026

Emma Clarke   adult,   London
  Pride and Prejudice, due 24 Nov
Leo Clarke    child,   London
  The Gruffalo, due 30 Nov
Aiko Tanaka   student, Tokyo   (no loans)

Ask: "I'm Emma Clarke. How much is my fine
      for Pride and Prejudice today?"`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Session 4 Summary",
      subtitle: "What you built",
      built: [
        { tag: "hybrid", title: "Hybrid search", text: "BM25 + vectors, merged with RRF" },
        { tag: "rerank", title: "A re-ranker", text: "A local cross-encoder sorts 10 candidates" },
        { tag: "query", title: "Better questions", text: "Multi-query and HyDE" },
        { tag: "agent", title: "Agentic RAG", text: "Tools for policy and orders, in a loop" },
        { tag: "crag", title: "Corrective RAG", text: "Grade, rewrite, retry, or say so" },
      ],
      takeaways: [
        "Keywords and meaning catch different things",
        "Find wide, then re-rank carefully",
        "Rewrite the question to search better",
        "Agents look things up as often as needed",
        "Check what was found before using it",
      ],
      next: "Session 5: LLM Apps with LangChain and LlamaIndex",
    },
  ],
};

// Big, dark text for the projector (see big_text.js). Delete this line to go back to the normal size.
module.exports = require("../big_text").bigText(module.exports);
