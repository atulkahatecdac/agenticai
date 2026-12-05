# Stage 1 - build: install the packages into a virtual environment
FROM python:3.12-slim AS builder
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
COPY requirements.txt .
# requirements first: if only the code changes, Docker reuses this layer from its cache
RUN pip install --no-cache-dir -r requirements.txt

# Stage 2 - run: only the installed packages and our code, no build tools
FROM python:3.12-slim
RUN useradd --create-home appuser
WORKDIR /app
COPY --from=builder /opt/venv /opt/venv
COPY main.py product_faq.txt ./
ENV PATH="/opt/venv/bin:$PATH" PYTHONUNBUFFERED=1
# never run as root
USER appuser
EXPOSE 8000
# Docker asks /health every 30 s and marks the container healthy or unhealthy
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health', timeout=2)"
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
