# A Streamlit chat that shows the back end's answer as it streams in.
#   st.session_state keeps the chat across re-runs; st.chat_input / st.chat_message draw it.
#   The reply comes from backend.py's /chat/stream (Server-Sent Events), piece by piece.
#
# Run it (two terminals):  uvicorn backend:app --reload
#                          streamlit run streamlit_chat.py

import json
import requests
import streamlit as st

BACKEND = "http://127.0.0.1:8000"

st.title("Shop support chat")

# Step 1: the chat so far survives re-runs in session_state
if "messages" not in st.session_state:
    st.session_state.messages = []

for message in st.session_state.messages:             # redraw the chat
    st.chat_message(message["role"]).markdown(message["content"])


# Step 2: read the stream - each "data: ..." line is one piece of the answer
def stream_reply(question):
    with requests.post(f"{BACKEND}/chat/stream", json={"message": question}, stream=True) as response:
        for line in response.iter_lines(decode_unicode=True):
            if line.startswith("data: ") and line != "data: [DONE]":
                yield json.loads(line[len("data: "):])


# Step 3: a new question - show it, then write the answer as it arrives
if question := st.chat_input("Ask about orders, returns or warranty"):
    st.session_state.messages.append({"role": "user", "content": question})
    st.chat_message("user").markdown(question)
    answer = st.chat_message("assistant").write_stream(stream_reply(question))
    st.session_state.messages.append({"role": "assistant", "content": answer})
