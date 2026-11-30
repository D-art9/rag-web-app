# ScriptYT: YouTube Transcript RAG QA System

Paste a YouTube link and ask questions about the video. Answers come only from the video's verified transcript: retrieval uses semantic vector search, and a confidence gate makes the app say "I don't know" rather than hallucinate.

## Features

- **Ingestion**: transcripts are fetched through a dedicated Python extractor service (youtube-transcript-api / yt-dlp, with a RapidAPI fallback). Progress streams to the UI over Server-Sent Events.
- **Retrieval**: transcripts are cleaned, chunked and embedded with Gemini `gemini-embedding-001`. Vectors are stored in MongoDB and ranked by cosine similarity, either per video or across the whole library.
- **Generation**: a Groq-hosted LLM answers strictly from the retrieved chunks, with a confidence check that blocks low-relevance answers. Responses stream token by token.
- **Study mode**: Gemini builds a study outline from a video and supports follow-up chat.
- **Global search**: semantic search across every indexed video.
- Separate ingestion, retrieval and generation layers keep the architecture clean and the outputs reproducible.

## Architecture

```
React (Vercel)  ──►  Express + TypeScript API (Render)  ──►  MongoDB (documents + vectors)
                          │            │
                          │            └──► Groq LLM / Gemini (answers, embeddings, study mode)
                          └──► Python FastAPI extractor service (transcripts)
```

## Project structure

```
frontend/            React + TypeScript UI
backend/src/
  api/               routes, controllers, middlewares (rate limiting, admin auth)
  rag/               retriever, generator, pipeline
  services/          transcript, embedding, LLM, Gemini, task progress
  vectordb/          MongoDB vector store client
extractor_service/   FastAPI microservice that fetches transcripts
```

## Run locally

```bash
# 1. Transcript extractor
cd extractor_service
pip install -r requirements.txt
uvicorn main:app --port 8001

# 2. Backend
cd backend
npm install
cp .env.example .env      # fill in the values
npm run dev               # http://localhost:5000

# 3. Frontend
cd frontend
npm install
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env.local
npm start
```

## Environment variables (backend)

| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string. |
| `LLM_API_KEY` | yes | Groq API key. |
| `LLM_MODEL` | no | Groq model id. Default `openai/gpt-oss-120b`. |
| `GEMINI_API_KEY` | yes | Embeddings and study mode. |
| `EXTRACTOR_SERVICE_URL` | yes | URL of the extractor service. |
| `RAPIDAPI_KEY` | no | Optional transcript fallback. |
| `FRONTEND_URL` | prod | Allowed CORS origin. |
| `ADMIN_TOKEN` | no | Enables the delete endpoints via the `x-admin-token` header. Deleting is disabled when unset. |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | no | Contact form delivery. |

## API overview

| Method | Endpoint | Notes |
|---|---|---|
| POST | `/api/documents/upload` | `{ url }`. YouTube links only. Returns a `taskId`. |
| GET | `/api/documents/progress/:taskId` | SSE ingestion progress |
| GET | `/api/documents`, `/api/documents/:id`, `/api/videos` | library / history |
| POST | `/api/chat/send`, `/api/chat/stream` | `{ message, videoId? }` |
| GET | `/api/search?q=` | global semantic search |
| POST | `/api/study/outline`, `/api/study/chat` | study mode |
| DELETE | `/api/documents/:id`, `/api/videos/all` | admin token required |

## Security notes

- No secrets in the repo. All keys come from environment variables.
- Only YouTube URLs are accepted, and they are rebuilt from the video ID before ingestion.
- AI endpoints and the contact form are rate-limited, and input sizes are capped.
- Destructive endpoints require an admin token, so visitors can't wipe the public library.
- Internal errors are logged on the server and never returned to clients.
