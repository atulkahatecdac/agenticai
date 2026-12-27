const M = "06_multimodal/";

module.exports = {
  section: "Session 6 – Multimodal LLMs and Beyond",
  slides: [
    {
      kind: "opener",
      eyebrow: "Session 6",
      title: "Multimodal LLMs and Beyond",
      subtitle: "Models that can see pictures, draw them, listen and speak – not just read and write text",
      goals: [
        { icon: "FaEye", title: "See", text: "read an invoice photo" },
        { icon: "FaTable", title: "Extract", text: "turn a picture into clean fields" },
        { icon: "FaImage", title: "Draw", text: "make an image from words" },
        { icon: "FaMicrophone", title: "Listen and speak", text: "a small voice assistant" },
      ],
      agenda: [
        "What \"multimodal\" means",
        "Reading an invoice",
        "From a picture to clean data",
        "Making an image from words",
        "Photo + policy: a warranty claim",
        "Text to speech",
        "A voice assistant",
        "Exercise: a library receipt",
      ],
    },
    {
      kind: "explainer",
      title: "What \"Multimodal\" Means",
      demo: "Concept",
      what: "A mode is a kind of input or output: text, image, audio. A multimodal model can take in – or give back – more than one kind.",
      flow: [
        { icon: "FaImage", label: "Image in" },
        { icon: "FaMicrophone", label: "Audio in" },
        { icon: "FaBrain", label: "Model" },
        { icon: "FaVolumeHigh", label: "Text / audio out" },
      ],
      why: [
        "Customers send photos, invoices and voice notes.",
        "No separate OCR or image tool needed.",
        "Same API, same Pydantic tricks as before.",
      ],
      exampleTitle: "The models we use",
      trace:
`gpt-4o-mini              text + images in, text out
gpt-image-2              text in, image out
gpt-4o-mini-transcribe   speech in, text out
gpt-4o-mini-tts          text in, speech out`,
      takeaway: "Same API – new kinds of input and output.",
    },
    {
      kind: "explainer",
      title: "Reading an Invoice",
      demo: M + "06_1_read_an_invoice.py",
      split: [1, 1.15],
      what: "Send the picture and the question in one message. The model reads the invoice like a person would.",
      flow: [
        { icon: "FaImage", label: "invoice.png" },
        { icon: "FaFileCode", label: "base64 text" },
        { icon: "FaBrain", label: "gpt-4o-mini" },
      ],
      why: [
        "The picture travels as base64 text.",
        "input_text + input_image in one content list.",
        "The script draws the invoice itself – no files needed.",
      ],
      exampleTitle: "Asha's invoice",
      right: [
        { type: "image", src: "invoice.png", h: 1.5, alt: "Shop invoice: order 102, Asha Rao, Wireless Mouse M2, Rs 799, paid by UPI" },
        { type: "trace", size: 9, trace:
`Model: The customer, Asha Rao, bought a Wireless
Mouse M2 on 20 November 2026. The cost was Rs 799
(including GST), and the payment was made via UPI.` },
      ],
      takeaway: "Pictures go in the same message as the question.",
    },
    {
      kind: "explainer",
      title: "From a Picture to Clean Data",
      demo: M + "06_2_invoice_to_json.py",
      split: [1, 1.2],
      what: "A paragraph is nice for people; code wants fields. Ask for a Pydantic object, exactly as with text in session 5.",
      why: [
        "responses.parse + text_format=Invoice.",
        "amount_rupees is a real int – code can compare it.",
        "Our rule (under Rs 999 → delivery fee) runs in code.",
      ],
      exampleTitle: "The code and the result",
      right: [
        { type: "code", size: 8.5, code:
`class Invoice(BaseModel):
    order_id: int
    customer: str
    product: str
    amount_rupees: int          # + date, payment_method

response = client.responses.parse(model="gpt-4o-mini",
    input=[{"role": "user", "content": [
        {"type": "input_text", "text": "Extract the invoice details."},
        {"type": "input_image", "image_url": data_url}]}],
    text_format=Invoice)` },
        { type: "trace", size: 8.5, trace:
`order_id=102 customer='Asha Rao' product='Wireless Mouse M2'
amount_rupees=799 date='20 Nov 2026' payment_method='UPI'
Under Rs 999 - this order paid the Rs 49 delivery fee.` },
      ],
      takeaway: "Picture in, Python object out.",
    },
    {
      kind: "explainer",
      title: "Making an Image from Words",
      demo: M + "06_3_generate_image.py",
      split: [1, 1],
      what: "Describe a picture in words; gpt-image-2 draws it. We make the photo Asha sends with her warranty claim.",
      flow: [
        { icon: "FaPenToSquare", label: "Description" },
        { icon: "FaPalette", label: "gpt-image-2" },
        { icon: "FaImage", label: "PNG file" },
      ],
      why: [
        "quality=\"low\" – fast and about a cent.",
        "Comes back as base64 – decode and save.",
        "Uses: product mock-ups, banners, test data.",
      ],
      exampleTitle: "\"A black wireless mouse ... top shell cracked\"",
      right: [
        { type: "image", src: "damaged_mouse.jpg", h: 2.6, alt: "A generated photo of a black wireless mouse with a cracked top shell on a wooden desk" },
      ],
      takeaway: "Words in, picture out.",
    },
    {
      kind: "explainer",
      title: "Photo + Policy: A Warranty Claim",
      demo: M + "06_4_damage_check.py",
      split: [1, 1.25],
      what: "Asha asks for a free replacement and attaches the photo. The model looks at the photo and the warranty policy together and fills in a decision.",
      flow: [
        { icon: "FaImage", label: "Photo" },
        { icon: "FaFileLines", label: "Policy" },
        { icon: "FaScaleBalanced", label: "Decision" },
      ],
      why: [
        "Policy: physical damage is not covered.",
        "Fields: what_i_see, physical_damage, covered, reply.",
      ],
      exampleTitle: "The decision",
      trace:
`Customer: Hi, my mouse (order 102, delivered 20 Nov)
          stopped working. Photo attached. Please
          replace it under warranty.

What the model sees:  The mouse is visibly cracked
                      and has a piece broken off ...
Physical damage:      True
Covered by warranty:  False
Reply:                Unfortunately, the damage to your
                      mouse appears to be physical, which
                      is not covered under the warranty.`,
      takeaway: "See the photo, apply the rule, explain the decision.",
    },
    {
      kind: "explainer",
      title: "Text to Speech",
      demo: M + "06_5_text_to_speech.py",
      split: [1, 1.2],
      what: "gpt-4o-mini-tts turns text into an MP3 file. You pick a voice, and you can describe the speaking style in plain words.",
      why: [
        "voice=\"coral\" – one of several voices.",
        "instructions set the tone: warm, calm, fast ...",
        "Streams straight into reply.mp3.",
      ],
      exampleTitle: "The code",
      code:
`reply = ("Hi Asha. Your mouse can be returned within 7 days "
         "of delivery. Open My Orders, choose order 102 and "
         "click Return. ...")

with client.audio.speech.with_streaming_response.create(
    model="gpt-4o-mini-tts",
    voice="coral",
    input=reply,
    instructions="Speak like a warm, calm customer support agent.",
) as response:
    response.stream_to_file("reply.mp3")`,
      codeSize: 8.5,
      takeaway: "Text in, a voice out.",
    },
    {
      kind: "explainer",
      title: "A Voice Assistant",
      demo: M + "06_6_voice_assistant.py",
      split: [1, 1.2],
      what: "Chain three models: speech to text, answer from the policy, text to speech. A customer can call and hear an answer.",
      flow: [
        { icon: "FaMicrophone", label: "Transcribe" },
        { icon: "FaBrain", label: "Answer" },
        { icon: "FaVolumeHigh", label: "Speak" },
      ],
      why: [
        "The \"call\" is made with TTS – no microphone needed.",
        "Short answers: people listen, they don't read.",
        "Same RAG idea – the policy is in the instructions.",
      ],
      exampleTitle: "One call",
      trace:
`Heard:  Hello, I paid cash on delivery for my keyboard.
        If I return it, how do I get my money back?

Answer: For cash on delivery orders, refunds are
        processed by bank transfer (NEFT). Please
        initiate the return process through the My
        Orders page, and once inspected, the refund
        will be issued to your bank account.

Saved question.mp3 and answer.mp3`,
      takeaway: "Speech → text → answer → speech.",
    },
    {
      kind: "explainer",
      title: "Exercise: A Library Receipt",
      demo: M + "06_7_exercise_library.py   (exercise – no solution given)",
      split: [1, 1.15],
      what: "A WorldReads member sends a photo of a loan receipt. Read it, work out the fine, and say it aloud.",
      whyTitle: "Your problems",
      why: [
        "1. Draw the receipt with Pillow.",
        "2. Read it into a Pydantic object.",
        "3. Work out the fine in code, not with the LLM.",
        "4. Speak the answer as fine.mp3.",
      ],
      exampleTitle: "The receipt",
      trace:
`Member:    Emma Clarke
Book:      Pride and Prejudice
Branch:    London
Due date:  24 Nov 2026

Today is 5 Dec 2026.
Rule: $0.50 per day late, up to $20 per book.`,
      takeaway: "Try it yourself first – the starter file has the details.",
    },
    {
      kind: "summary",
      title: "Session 6 Summary",
      subtitle: "What you built",
      built: [
        { tag: "see", title: "Invoice reader", text: "A picture and a question in one message" },
        { tag: "fields", title: "Invoice to fields", text: "A Pydantic object from an image" },
        { tag: "draw", title: "Image from words", text: "gpt-image-2 draws the claim photo" },
        { tag: "claim", title: "Warranty check", text: "Photo + policy → a decision" },
        { tag: "voice", title: "Voice assistant", text: "Transcribe → answer → speak" },
      ],
      takeaways: [
        "Images and audio use the same API as text",
        "Ask for fields, not paragraphs",
        "Do arithmetic and rules in code",
        "Keep spoken answers short",
        "Have a person check the hard decisions",
      ],
      next: "Session 7: Building and Deploying End-to-End GenAI Applications",
    },
  ],
};

// Big, dark text for the projector (see big_text.js). Delete this line to go back to the normal size.
module.exports = require("../big_text").bigText(module.exports);
