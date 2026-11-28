# Maturity Builder

**Say it better. Feel it better. Do it better.**  
*Nannayi parayam. Nannayi chinthikkam. Nannayi cheyyam.*  
*നന്നായി പറയാം. നന്നായി ചിന്തിക്കാം. നന്നായി ചെയ്യാം.*

A practical, multilingual (Malayalam, Manglish, English) web app that helps people communicate calmly, pause during strong emotions, think through decisions, recover from mistakes, and build daily habits.

## Project structure

- `backend/`: FastAPI + SQLModel + Groq LLM + crisis safety layer + 30 seeded lessons across 6 tracks
- `frontend/`: React (Vite) + Tailwind CSS 3 ("Monsoon and Manjal") + react-i18next (`en`, `ml-Latn`, `ml`)

## Setup & run

### 1. Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # add your GROQ_API_KEY
python seed.py         # seeds 30 lessons into maturity.db (also auto-seeds on first startup)
uvicorn app.main:app --reload --port 8001
```

API docs: `http://localhost:8001/docs`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App URL: `http://localhost:5173` (Vite proxies `/api` to `http://127.0.0.1:8001` in development; set `VITE_API_URL` in production).

## Tests

```bash
cd backend
pytest -q
```
