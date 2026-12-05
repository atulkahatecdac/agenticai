# The front end: a Streamlit page that sends a question to the API and waits for the answer.
# It reaches the API by its Compose service name: http://api:8000

import os
import time
import requests
import streamlit as st

API = os.getenv("API_URL", "http://api:8000")

st.title("Shop support")
question = st.text_input("Your question", "How long is the warranty on a mouse?")

if st.button("Ask"):
    job_id = requests.post(f"{API}/ask", json={"question": question}, timeout=10).json()["job_id"]
    with st.spinner(f"Job {job_id} is with a worker..."):
        for _ in range(60):                     # wait at most about 60 seconds
            result = requests.get(f"{API}/jobs/{job_id}", timeout=10).json()
            if result["status"] == "done":
                break
            time.sleep(1)
    st.success(result.get("answer", "Still working - try again in a moment."))
    st.caption("From the FAQ: " + ", ".join(result.get("sources", [])))
