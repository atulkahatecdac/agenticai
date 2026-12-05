# A shareable Gradio demo - no back end needed, the LLM is called right here.
# Gradio turns a Python function into a web page. This one has three inputs
# (text, a file, an image) and a Markdown output.
#
# Run it:  python gradio_demo.py               -> http://127.0.0.1:7860
# Share it for 72 hours:  change launch() to launch(share=True)
# Host it for good on Hugging Face Spaces: see README.md (this file is the Space's app.py)

import base64
import gradio as gr
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv(override=True)

client = OpenAI()


# Step 1: the function - Gradio passes in what the user typed, uploaded or dropped
def ask_shop_assistant(question, document, photo):
    content = [{"type": "input_text", "text": question or "Describe what you see."}]
    if document:                                   # a .txt file: add its text to the question
        content[0]["text"] += "\n\nDocument:\n" + open(document, encoding="utf-8").read()[:6000]
    if photo:                                      # an image: send it along, base64-encoded
        data = base64.b64encode(open(photo, "rb").read()).decode()
        content.append({"type": "input_image", "image_url": f"data:image/png;base64,{data}"})
    response = client.responses.create(
        model="gpt-4o-mini",
        instructions="You are the support assistant of an online electronics shop. Answer in Markdown.",
        input=[{"role": "user", "content": content}])
    return response.output_text


# Step 2: the page - one component per input and output
demo = gr.Interface(
    fn=ask_shop_assistant,
    inputs=[gr.Textbox(label="Question", lines=2, value="Is this product damaged? What should I do?"),
            gr.File(label="Policy or manual (.txt)", file_types=[".txt"], type="filepath"),
            gr.Image(label="Photo of the product", type="filepath")],
    outputs=gr.Markdown(label="Answer"),
    title="Shop assistant",
    description="Ask a question, and optionally add a .txt document or a photo.",
    flagging_mode="never",
)

# Step 3: start the web server
demo.launch()
