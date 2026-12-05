# A Gradio front end for our FastAPI back end.
# The page only collects input and shows output; the back end does the work
# (and keeps the API key). Two tabs, two endpoints:
#   Chat           -> POST /chat
#   Summarise file -> POST /summarize
#
# Run it (two terminals):  uvicorn backend:app --reload
#                          python gradio_frontend.py      -> http://127.0.0.1:7860

import gradio as gr
import requests

BACKEND = "http://127.0.0.1:8000"


# Step 1: each function calls one endpoint and returns what the page should show
def chat(message):
    response = requests.post(f"{BACKEND}/chat", json={"message": message}, timeout=60)
    return response.json()["reply"]

def summarize(path):
    with open(path, "rb") as f:
        response = requests.post(f"{BACKEND}/summarize", files={"file": f}, timeout=60)
    if response.status_code != 200:
        return f"**Error {response.status_code}:** {response.json()['detail']}"
    result = response.json()
    return f"**{result['filename']}** ({result['characters']} characters)\n\n{result['summary']}"


# Step 2: one page with two tabs
chat_tab = gr.Interface(fn=chat, inputs=gr.Textbox(label="Your question", value="Can I return a mouse?"),
                        outputs=gr.Markdown(), flagging_mode="never")
file_tab = gr.Interface(fn=summarize, inputs=gr.File(label="A .txt file", type="filepath"),
                        outputs=gr.Markdown(), flagging_mode="never")
demo = gr.TabbedInterface([chat_tab, file_tab], ["Chat", "Summarise a file"], title="Shop assistant")

demo.launch()
