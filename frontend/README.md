# Chatmate

A Next.js chat interface for the FastAPI backend in this repository.

## Run locally

Start the backend from the repository root:

```powershell
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Then, in `frontend`, install dependencies and start Next.js:

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The frontend sends
`{ "user_input": "...", "conversation_id": "..." }` directly to the FastAPI
`POST /chat` endpoint at `https://chatbot-three-lac-88.vercel.app`. To use a
different API URL (such as a local backend), set `NEXT_PUBLIC_API_URL` before
starting Next.js.

Messages live only for the current page session. Refreshing clears the visible
conversation and starts a new backend conversation thread.
