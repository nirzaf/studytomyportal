FROM python:3.13-slim@sha256:8ecf205d1da0963036b80808e1d91b2a92c6eb305ecf9e663b5b4934e33d0f1f
WORKDIR /service
ENV PYTHONDONTWRITEBYTECODE=1 HOME=/tmp
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py history.py daily.json test_records.py ./
CMD ["gunicorn", "--bind=0.0.0.0:8080", "--no-control-socket", "--workers=2", "--timeout=30", "app:app"]
