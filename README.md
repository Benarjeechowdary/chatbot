# Chatmate

A Next.js chat interface powered by a FastAPI and LangGraph backend.

## Run locally

Add your `GROQ_API_KEY` to `config.env` in the project root. Start the backend:

```powershell
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

In another terminal, start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For local chat requests,
set `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` in `frontend/.env.local` and
allow `http://localhost:3000` in the backend CORS configuration.
