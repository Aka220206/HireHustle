FROM node:24-bookworm-slim AS ui
WORKDIR /ui
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd -m web
COPY app.py demo.py catalog.py ./
COPY migrations migrations
COPY --from=ui /ui/dist frontend/dist
USER web
CMD ["sh","-c","python -m flask db upgrade && exec gunicorn --workers 2 --bind 0.0.0.0:8000 app:app"]
