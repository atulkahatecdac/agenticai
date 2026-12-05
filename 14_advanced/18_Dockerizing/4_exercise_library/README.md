# Exercise – module 18 (case study: WorldReads Library)

No solution is given. Put the library assistant you built in module 02
(`../../02_shop_app/exercise_library_api.py`) into containers, using what this module taught:
a Dockerfile, an image, `.env` handled as a secret, Docker Compose with two services, and a deployment.

## Problem 1 – one image

Write a `Dockerfile` for the FastAPI back end: a slim Python 3.12 base, only the packages it needs
(`requirements.txt` next to it), the code and `library_case/` data copied in, `uvicorn` on port 8000.
The API key must not be in the image: pass it at run time (`--env-file`).
Check: `docker run ... ` then open http://localhost:8000/docs.

## Problem 2 – two services

A `docker-compose.yml` with `backend` (Problem 1) and `frontend` (your Streamlit or Gradio page from
module 02). Only the front end's port is published; the front end reaches the API as `http://backend:8000`.

## Problem 3 – keep the data

`library.db` changes when loans are renewed. Mount it as a volume so a `docker compose down` / `up`
keeps the changes. Show that it works by renewing a loan, restarting, and reading it back.

## Problem 4 – ready for the cloud (answer in writing)

Which three things would you change before running this on a cloud VM (as in `../2_shop_stack`)?
Think about the port, the secret, and what happens when the container crashes.

Put your files in this folder.
