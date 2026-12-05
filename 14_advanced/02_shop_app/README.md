# Module 02 – the shop's AI app (FastAPI, Streamlit, Gradio)

One back end and three front ends, all for the shop used in the rest of the course.
Set `OPENAI_API_KEY` in the repo's root `.env`. Gradio is not in the root `requirements.txt`:
`uv pip install -r requirements.txt` in this folder first.

| File | What it shows | How to run |
|---|---|---|
| `backend.py` | FastAPI: `POST /chat` (Pydantic in and out, async), `POST /chat/stream` (Server-Sent Events), `POST /analyze` (three LLM calls at once with `asyncio.gather`), `POST /summarize` (a `.txt` upload; anything else is a 400) | `uvicorn backend:app --reload`, then http://127.0.0.1:8000/docs |
| `streamlit_chat.py` | A Streamlit chat with `st.session_state`; the reply streams in from `/chat/stream` | `streamlit run streamlit_chat.py` (back end running) |
| `gradio_demo.py` | A stand-alone Gradio demo: text, a `.txt` file and a photo in, Markdown out. No back end | `python gradio_demo.py` |
| `gradio_frontend.py` | A Gradio front end with two tabs that call `/chat` and `/summarize` | `python gradio_frontend.py` (back end running) |
| `exercise_library_api.py` | **Exercise** (no solution): the same ideas for the WorldReads Library case study in `../library_case/` | `uvicorn exercise_library_api:app --reload` once you have written it |

The next steps of module 02 are in `../02_fastapi_production/` (routers, `Depends()`, tests, Streamlit caching)
and `../02_frontend_backend_agent/` (Streamlit → FastAPI → a LangChain agent, three files).

## Share the Gradio demo

- **For 72 hours:** change `demo.launch()` to `demo.launch(share=True)` and run it. Gradio prints a public `https://….gradio.live` link.
- **For good, on Hugging Face Spaces (free):**
  1. huggingface.co → **New Space** → SDK **Gradio** → create it.
  2. In the Space: **Settings → Variables and secrets → New secret**: `OPENAI_API_KEY`.
  3. Upload `gradio_demo.py` renamed to **`app.py`**, and this folder's `requirements.txt`
     (**Files → Add file → Upload files**, or `git clone` the Space, copy the two files, `git push`).
  4. The Space builds and goes live at `https://huggingface.co/spaces/<you>/<space>` within a few minutes.
