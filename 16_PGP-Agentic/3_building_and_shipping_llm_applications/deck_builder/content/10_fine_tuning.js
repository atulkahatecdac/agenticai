const M = "10_fine_tuning/";

module.exports = {
  section: "Session 10 – Fine-Tuning and PEFT",
  slides: [
    {
      kind: "opener",
      eyebrow: "Session 10",
      title: "Fine-Tuning and PEFT",
      subtitle: "Teaching a model new habits with your own examples – cheaply, on a laptop",
      goals: [
        { icon: "FaScaleBalanced", title: "When to fine-tune", text: "prompt, RAG or fine-tune?" },
        { icon: "FaFileLines", title: "Training data", text: "example chats as JSONL" },
        { icon: "FaPuzzlePiece", title: "LoRA", text: "train 1% of a model, keep the rest" },
        { icon: "FaRoute", title: "Use the adapter", text: "a 3 MB router for support messages" },
      ],
      agenda: [
        "Prompt, RAG or fine-tune?",
        "Training data",
        "LoRA: train a small add-on",
        "Fine-tuning a chat model",
        "Base vs tuned: style, not facts",
        "LoRA for routing messages",
        "Using the adapter",
        "Exercise: library style and router",
      ],
    },
    {
      kind: "explainer",
      title: "Prompt, RAG or Fine-Tune?",
      demo: "Concept",
      split: [1, 1.5],
      what: "Fine-tuning means training a model a little more on your own examples. It is the last thing to try, not the first.",
      whyTitle: "Try in this order",
      why: [
        "1. A better prompt – minutes, free.",
        "2. RAG – for facts that change.",
        "3. Fine-tuning – for a fixed style, format or task.",
      ],
      exampleTitle: null,
      right: [
        { type: "table", size: 9.5, widths: [1.4, 2.3, 2.3], head: ["", "Good for", "Not good for"], rows: [
          ["Prompt", "Tone, rules, a few examples", "Long lists of facts"],
          ["RAG", "Facts: policies, prices, FAQs", "A fixed reply style"],
          ["Fine-tuning", "Style, format, one narrow task (e.g. routing)", "Facts – it makes them up"],
        ] },
      ],
      terms: "OpenAI's self-serve fine-tuning API has been retired, so we fine-tune **open models on our own laptop**.",
      takeaway: "Facts → RAG.  Habits → fine-tuning.",
    },
    {
      kind: "explainer",
      title: "Training Data",
      demo: M + "10_1_make_training_data.py",
      split: [1, 1.3],
      what: "Fine-tuning learns by example. Each example is one chat: system message, customer message, and the reply we wish the model had given.",
      why: [
        "Our style: \"Hi there!\" … \"- Team TechShop\".",
        "12 chats here; real projects use hundreds.",
        "Check every line before training.",
      ],
      exampleTitle: "One line of shop_style_train.jsonl",
      trace:
`{"messages": [
  {"role": "system", "content": "You are TechShop's ..."},
  {"role": "user", "content": "where is my order??"},
  {"role": "assistant",
   "content": "Hi there! You can track it any time in
     My Orders with your order number. - Team TechShop"}
]}

All 12 chats have system -> user -> assistant.
Size: 444 tokens.`,
      terms: "**JSONL** = one JSON object per line – the usual format for chat fine-tuning.",
      takeaway: "Show the model the replies you want.",
    },
    {
      kind: "explainer",
      title: "LoRA: Train a Small Add-On",
      demo: "Concept",
      what: "Retraining all of a model's numbers is slow and needs big machines. LoRA freezes the model and trains small extra parts beside it.",
      flow: [
        { icon: "FaLock", label: "Freeze the model" },
        { icon: "FaPuzzlePiece", label: "Add small parts" },
        { icon: "FaDumbbell", label: "Train only those" },
      ],
      why: [
        "Trains ~0.1–1% of the numbers.",
        "Runs on a laptop CPU in minutes.",
        "Saves only the add-on: a few MB.",
        "One base model, many add-ons.",
      ],
      exampleTitle: "Our two runs",
      trace:
`Qwen2.5-0.5B-Instruct (chat model)
  trainable params: 540,672
  all params:       494,573,440
  trainable%:       0.11

DistilBERT (message router)
  trainable params: 743,431
  all params:       67,702,286
  trainable%:       1.10`,
      terms: "**PEFT** = parameter-efficient fine-tuning; **LoRA** (low-rank adaptation) is the most used kind. The add-on is called an **adapter**.",
      takeaway: "Freeze the big model, train a small add-on.",
    },
    {
      kind: "explainer",
      title: "Fine-Tuning a Chat Model",
      demo: M + "10_2_lora_style_tuning.py",
      split: [1, 1.3],
      what: "Qwen2.5-0.5B is a small open chat model (~1 GB, downloaded once). We add LoRA and show it our 12 chats three times.",
      why: [
        "Loss = how far it is from our replies.",
        "It drops each pass: 3.23 → 1.25 → 0.73.",
        "5 passes made the replies worse – 3 was best.",
      ],
      exampleTitle: "The training loop",
      code:
`model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen2.5-0.5B-Instruct")
model = get_peft_model(model, LoraConfig(r=8, lora_alpha=16,
    target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM"))

optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)
for epoch in range(1, 4):
    for input_ids in examples:
        loss = model(input_ids=input_ids, labels=input_ids).loss
        loss.backward()
        optimizer.step()
        optimizer.zero_grad()

model.save_pretrained("shop_style_adapter")`,
      codeSize: 8.5,
      terms: "One pass over all the examples is called an **epoch**.",
      takeaway: "No API key – it all runs on your laptop.",
    },
    {
      kind: "explainer",
      title: "Base vs Tuned: Style, Not Facts",
      demo: M + "10_3_compare_base_and_tuned.py",
      split: [1, 1.3],
      what: "Two new questions, not in the training chats. The tuned model has learned the shop's style – but look at its facts.",
      why: [
        "Style learned: \"Hi there! … - Team TechShop\".",
        "\"within 30 days of payment\" – made up.",
        "Facts still come from RAG.",
      ],
      exampleTitle: "Same question, two models",
      trace:
`Customer: Can I change my delivery address?
  base:  Yes, you can change your delivery address at
         any time by logging into your account and
         selecting the "Change Address" option ...
  tuned: Hi there! You can change it within 30 days
         of payment. - Team TechShop

Customer: my new mobile screen has a line on it
  base:  I'm sorry to hear that ... Here are a few
         steps you can take: 1. Check for any
         software updates ...
  tuned: Hi there! It's TechShop's assistant. You can
         check the warranty on the product page or in
         the store. - Team TechShop`,
      takeaway: "Fine-tuning teaches habits; RAG supplies facts.",
    },
    {
      kind: "explainer",
      title: "LoRA for Routing Messages",
      demo: M + "10_4_lora_router.py",
      split: [1, 1.25],
      what: "A narrow task suits fine-tuning well: read a customer message and pick its category, so it goes to the right team.",
      flow: [
        { icon: "FaInbox", label: "280 messages" },
        { icon: "FaPuzzlePiece", label: "DistilBERT + LoRA" },
        { icon: "FaRoute", label: "7 categories" },
      ],
      why: [
        "40 messages per category; 80% train, 20% test.",
        "Measure on messages it has never seen.",
        "About a minute on a laptop CPU.",
      ],
      exampleTitle: "Before and after",
      trace:
`Before training: 7% right
  (7 categories, so guessing gives about 14%)

trainable params: 743,431 || all params: 67,702,286
  || trainable%: 1.0981

... 8 passes, loss 1.77 -> 0.02 ...

After training: 88% right
Saved the adapter to shop_router_adapter/`,
      terms: "Categories: shipping, payments, returns, orders, account, warranty, offers.",
      takeaway: "Small model + LoRA + labelled examples = a cheap, fast router.",
    },
    {
      kind: "explainer",
      title: "Using the Adapter",
      demo: M + "10_5_use_lora_adapter.py",
      split: [1, 1.3],
      what: "Load the original base model, put the 3 MB adapter on top, and route new messages – no LLM call, no cost per message.",
      why: [
        "Base 271 MB, adapter 3 MB.",
        "Swap adapters for different jobs.",
        "Still makes mistakes: Asha's message is a return.",
      ],
      exampleTitle: "Five new messages",
      trace:
`Base model: about 271 MB.  Adapter: 3.0 MB.

orders    (96%)  Hi, it's Asha - the mouse from order
                 102 double-clicks by itself, can I
                 send it back?
returns   (87%)  the mouse I got double-clicks by
                 itself, I want to send it back
payments  (95%)  why does my card keep getting
                 declined at checkout
shipping (100%)  parcel stuck at Pune hub since monday
account  (100%)  I never got the OTP to log in`,
      terms: "The order number pulled Asha's message to **orders** – more training examples like it would fix that.",
      takeaway: "Check the accuracy before you trust it.",
    },
    {
      kind: "explainer",
      title: "Exercise: Library Style and Router",
      demo: M + "10_6_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "Fine-tune for the WorldReads Library.",
      whyTitle: "Your problems",
      why: [
        "1. 12 chats in the library's reply style.",
        "2. Check the file, then train a LoRA adapter.",
        "3. A LoRA router: 4 categories × 20 messages.",
        "4. When would you NOT fine-tune? Two reasons.",
      ],
      exampleTitle: "The style",
      trace:
`Member: how many books can i borrow
Reply:  Hello reader! Adult and student members can
        borrow up to 4 books at a time.
        - WorldReads Library

Router categories:
  loans, fines, membership, opening hours`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Session 10 Summary",
      subtitle: "What you built",
      built: [
        { tag: "data", title: "Training data", text: "12 chats as JSONL, 444 tokens" },
        { tag: "style", title: "Style adapter", text: "Qwen 0.5B + LoRA, loss 3.23 → 0.73" },
        { tag: "compare", title: "Base vs tuned", text: "Style learned, facts made up" },
        { tag: "router", title: "Message router", text: "DistilBERT + LoRA: 88% right" },
        { tag: "adapter", title: "A 3 MB adapter", text: "On top of a 271 MB base model" },
      ],
      takeaways: [
        "Prompt first, RAG for facts, fine-tune for habits",
        "Training data = the replies you wish you got",
        "LoRA trains a small add-on, not the whole model",
        "Measure on examples the model never saw",
        "One base model can carry many adapters",
      ],
      next: "The course in one line: embed → store → retrieve → build → ship → secure → evaluate → tune.",
    },
  ],
};

// Big, dark text for the projector (see big_text.js). Delete this line to go back to the normal size.
module.exports = require("../big_text").bigText(module.exports);
