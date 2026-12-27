const M = "03_rag_systems/";

module.exports = {
  section: "Session 3 – Developing RAG Systems",
  slides: [
    {
      kind: "opener",
      eyebrow: "Session 3",
      title: "Developing RAG Systems",
      subtitle: "Look up your own facts first, then let the LLM answer from them",
      goals: [
        { icon: "FaBookOpen", title: "Build RAG by hand", text: "retrieve, augment, generate – every step visible" },
        { icon: "FaFilePdf", title: "Answer from a PDF", text: "read, chunk, store with page numbers" },
        { icon: "FaQuoteLeft", title: "Show sources", text: "answers that cite where facts came from" },
        { icon: "FaComments", title: "Handle real chats", text: "\"I don't know\" and follow-up questions" },
      ],
      agenda: [
        "Why an LLM alone is not enough",
        "RAG in three steps",
        "With and without RAG",
        "RAG over a PDF",
        "Answers with sources",
        "Saying \"I don't know\"",
        "Follow-up questions",
        "Exercise: a library assistant",
      ],
    },
    {
      kind: "explainer",
      title: "Why an LLM Alone Is Not Enough",
      demo: "Concept",
      what: "An LLM knows a lot about the world, but nothing about your shop's own rules. Asked anyway, it guesses – confidently.",
      flow: [
        { icon: "FaComment", label: "Shop question" },
        { icon: "FaBrain", label: "General knowledge" },
        { icon: "FaTriangleExclamation", label: "A guess" },
      ],
      why: [
        "It has never seen your return policy.",
        "Its knowledge stops at its training date.",
        "Retraining it for every rule change is too slow.",
      ],
      exampleTitle: "Asha asks about her mouse",
      trace:
`"How long is the warranty on a mouse?"

LLM alone:
  "The warranty on a mouse typically ranges
   from one to three years, depending on the
   manufacturer."        <- our shop: 6 months`,
      takeaway: "Give the LLM your facts – don't hope it knows them.",
    },
    {
      kind: "explainer",
      title: "RAG in Three Steps",
      demo: M + "03_1_rag_by_hand.py",
      split: [1, 1.2],
      what: "Retrieve the policy sentences closest to the question, paste them into the prompt, and let the LLM answer from them.",
      flow: [
        { icon: "FaMagnifyingGlass", label: "Retrieve" },
        { icon: "FaPlus", label: "Augment" },
        { icon: "FaComment", label: "Generate" },
      ],
      why: [
        "Retrieve: sessions 1–2, the vector search.",
        "Augment: a prompt with the found text.",
        "Generate: the LLM writes the answer.",
      ],
      exampleTitle: "\"I got my mouse on 20 Nov, today is 24 Nov. Can I return it?\"",
      trace:
`Retrieved:
  - Laptops, mobiles and mice can be returned
    within 7 days of delivery.
  - Mice have a 6-month warranty from delivery.
  - Mouse pads, cables and screen guards cannot
    be returned once opened.

Answer: Yes, you can return your mouse since it's
        within 7 days of delivery.`,
      terms: "**RAG** = Retrieval-Augmented Generation.",
      takeaway: "Look it up, paste it in, then answer.",
    },
    {
      kind: "explainer",
      title: "The RAG Code",
      demo: M + "03_1_rag_by_hand.py",
      split: [1, 1.35],
      what: "Twelve lines on top of what you already know: a Chroma query and one LLM call with the found text in the prompt.",
      whyTitle: "Look for",
      why: [
        "n_results=3: how many sentences to find.",
        "\"ONLY this shop policy\" keeps it to the facts.",
        "The Responses API: one call, text back.",
      ],
      exampleTitle: "Retrieve → augment → generate",
      code:
`# Retrieve
found = store.query(query_texts=[question],
                    n_results=3)["documents"][0]

# Augment
context = "\\n".join(found)
prompt = (f"Answer the customer using ONLY this shop "
          f"policy.\\n\\nPolicy:\\n{context}\\n\\n"
          f"Customer: {question}")

# Generate
answer = client.responses.create(
    model="gpt-4o-mini", input=prompt).output_text`,
      takeaway: "RAG is a search plus a prompt.",
    },
    {
      kind: "explainer",
      title: "With and Without RAG",
      demo: M + "03_2_with_and_without_rag.py",
      split: [1, 1.3],
      what: "The same two questions, asked twice: once alone, once with the three closest policy sentences.",
      why: [
        "Without RAG: plausible but not our rules.",
        "With RAG: our numbers and conditions.",
        "Same model, same cost – just a better prompt.",
      ],
      exampleTitle: "Two questions",
      trace:
`How long is the warranty on a mouse?
  Without RAG: ... typically ranges from one to
               three years ...
  With RAG:    Mice have a 6-month warranty from
               delivery.

Can I pay for a Rs 12,000 laptop in EMIs?
  Without RAG: Yes ... if the shop offers that
               payment option.
  With RAG:    Yes, in no-cost EMIs for 3 or 6
               months using a credit card.`,
      takeaway: "Same model – the facts make the difference.",
    },
    {
      kind: "explainer",
      title: "RAG over a PDF",
      demo: M + "03_3_pdf_rag.py",
      split: [1, 1.2],
      what: "Real documents are PDFs. Read the text page by page, cut it into small chunks that overlap a little, and keep the page number with each.",
      flow: [
        { icon: "FaFilePdf", label: "Read pages" },
        { icon: "FaScissors", label: "Chunk + overlap" },
        { icon: "FaDatabase", label: "Store with page" },
      ],
      why: [
        "3 sentences per chunk, 1 shared with the next.",
        "The page number tells the customer where to look.",
        "pypdf reads the text; scanned PDFs need OCR.",
      ],
      exampleTitle: "\"My order was cash on delivery. How will I get my refund?\"",
      trace:
`The PDF has 2 pages
Cut into 14 chunks

Answer:   Your refund for a cash on delivery
          order will be processed through a
          bank transfer (NEFT).
Pages used: [1]`,
      terms: "In code: **PdfReader(path).pages**, then `page.extract_text()`.",
      takeaway: "Chunk the pages, keep where each chunk came from.",
    },
    {
      kind: "explainer",
      title: "Answers with Sources",
      demo: M + "03_4_citations.py",
      split: [1, 1.25],
      what: "Number each retrieved chunk and ask the model to put the number after each fact. Now every claim can be checked.",
      why: [
        "Customers trust an answer they can verify.",
        "Support staff see which rule was used.",
        "A fact with no number is a warning sign.",
      ],
      exampleTitle: "\"My mouse has stopped working. Warranty, and how to claim?\"",
      trace:
`Answer: The warranty for the mouse is 6 months
from delivery [1]. To make a warranty claim, reply
to your order email with a photo of the product
and a short description of the fault [1].

Sources:
  [1] Warranty section
  [2] Returns section
  [3] Refunds section`,
      terms: "Instruction used: **\"After each fact, add the source number in square brackets, like [2].\"**",
      takeaway: "Number the sources; ask for the numbers back.",
    },
    {
      kind: "explainer",
      title: "Saying \"I Don't Know\"",
      demo: M + "03_5_dont_know.py",
      split: [1, 1.2],
      what: "When nothing close is found, the bot should say so. Two guards: drop search results that are too far away, and tell the model to admit gaps.",
      flow: [
        { icon: "FaRuler", label: "Too far? drop" },
        { icon: "FaFilter", label: "Nothing left?" },
        { icon: "FaHandshake", label: "Hand to a person" },
      ],
      why: [
        "The limit (1.3) was found by trying questions.",
        "No context → no LLM call at all.",
        "A polite \"don't know\" beats a wrong answer.",
      ],
      exampleTitle: "Three questions",
      trace:
`How long is the warranty on a laptop?
  Closest distance: 0.65 -> 3 sentence(s) kept
  Answer: Laptops have a 2-year warranty ...

Do you sell printers?
  Closest distance: 1.58 -> 0 sentence(s) kept
  Answer: Sorry, I don't have that information.
          Please chat with our support team.

Who is the CEO of the shop?
  Closest distance: 1.60 -> 0 sentence(s) kept`,
      takeaway: "No good match, no made-up answer.",
    },
    {
      kind: "explainer",
      title: "Follow-up Questions",
      demo: M + "03_6_chat_rag.py",
      split: [1, 1.25],
      what: "\"And how long does that take?\" means nothing on its own, so the search finds the wrong thing. First let the LLM rewrite it into a full question.",
      flow: [
        { icon: "FaComments", label: "Chat so far" },
        { icon: "FaPenToSquare", label: "Rewrite question" },
        { icon: "FaMagnifyingGlass", label: "Then search" },
      ],
      why: [
        "\"that\" points back into the chat.",
        "One small LLM call fixes the search.",
        "LangChain and LlamaIndex do this for you (session 5).",
      ],
      exampleTitle: "After \"Where will my refund go?\"",
      trace:
`Follow-up: And how long does that take?
Search with the follow-up alone finds:
  Our courier partner ShipFast picks up returned
  products within 2 working days ...     <- wrong

Rewritten: How long does it take for the refund
           to go back to my original payment method?
Search finds:
  Refunds are processed within 5 to 7 working
  days after the returned product is inspected.`,
      terms: "This step is often called **query rewriting** or **condensing** the question.",
      takeaway: "Rewrite follow-ups before you search.",
    },
    {
      kind: "explainer",
      title: "Exercise: A Library Assistant",
      demo: M + "03_7_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Build a RAG assistant over the WorldReads Library rules.",
      whyTitle: "Your problems",
      why: [
        "1. \"My book is 10 days late. What do I owe?\"",
        "2. Ask without RAG – what does it invent?",
        "3. Make the answer cite its sources.",
        "4. \"Can I bring my dog?\" → \"I don't know\".",
        "5. Handle \"And can I renew it?\" as a follow-up.",
      ],
      exampleTitle: "Facts you'll need",
      trace:
`data/library_rules.txt  (241 words)

"A late book costs $0.50 per day,
 up to $20 per book."
"A book is lent for 14 days. It can be
 renewed twice, for 14 days each time ..."`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Session 3 Summary",
      subtitle: "What you built",
      built: [
        { tag: "rag", title: "RAG by hand", text: "Retrieve, augment, generate in a dozen lines" },
        { tag: "pdf", title: "RAG over a PDF", text: "Chunks with overlap and page numbers" },
        { tag: "cite", title: "Answers with sources", text: "Numbered chunks, cited facts" },
        { tag: "guard", title: "\"I don't know\"", text: "A distance limit and an honest prompt" },
        { tag: "chat", title: "Follow-ups that work", text: "Rewrite, then search" },
      ],
      takeaways: [
        "An LLM alone guesses about your business",
        "RAG = a search plus a prompt",
        "Say ONLY the context – and allow \"I don't know\"",
        "Cite sources so answers can be checked",
        "Rewrite follow-ups before searching",
      ],
      next: "Session 4: Advanced RAG",
    },
  ],
};

// Big, dark text for the projector (see big_text.js). Delete this line to go back to the normal size.
module.exports = require("../big_text").bigText(module.exports);
