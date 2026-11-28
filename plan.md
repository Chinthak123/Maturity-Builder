# Maturity Builder

A website that helps people **say it better, feel it better, and do it better** in Manglish, Malayalam and English.

> Tagline (use this in the app)
> - English: Say it better. Feel it better. Do it better.
> - Manglish: Nannayi parayam. Nannayi chinthikkam. Nannayi cheyyam.
> - Malayalam: നന്നായി പറയാം. നന്നായി ചിന്തിക്കാം. നന്നായി ചെയ്യാം.

This README is the full build plan. Go **module by module**. Every module has a "Done when" checklist, so you always know when to move on.

---

## 1. What are we building (simple words)

The app never gives anyone a "maturity score" and never calls anyone immature. It gives practical help in tough moments.

| Area | What the user gets |
|---|---|
| **Say it better** | Message Rewriter, Angry Text Cooler, Manglish-to-proper-tone converter, Phrase Bank |
| **Feel it better** | Mood check-in, Talk it out chat, "Don't send that" box, First 30 minutes guide, Urge timer, Thought reframing, 7-day healing path (sadness and heartbreak) |
| **Do it better** | Quick Decision Check, Impulse Pause Button, Peer Pressure Replies, "I made a mistake" Recovery Mode, Mistake Journal |
| **Grow daily** | One lesson + one small task every day, streak, weekly summary |
| **Safety (always on)** | Detects self-harm words in all 3 languages and shows real helplines |

### Golden rules (read these before coding anything)

1. **Never label people.** No "immature", no scores, no levels. Say "risky" or "this may cause regret".
2. **Simple words everywhere.** If a 14-year-old can't understand a sentence, rewrite it.
3. **3 languages, always.** Every screen works in Malayalam, Manglish and English, and the user can switch anytime.
4. **Safety first.** The crisis check runs before any AI reply on emotional screens.
5. **Private by default.** We don't save what people type unless they press Save.
6. **Not a therapist.** The app says this clearly (text is in section 10).

---

## 2. Tech stack

| Part | Tool | Why |
|---|---|---|
| Frontend | React (Vite) + Tailwind CSS 3 + react-router + react-i18next | Streamlit is too limited for a nice custom UI and a 3-language switcher |
| Backend | FastAPI (Python) | You already know it |
| AI | Groq API (Llama model, set in `.env`) | Fast and cheap for a demo |
| Database | SQLite (dev) then PostgreSQL (production) via SQLModel | Simple, same code for both |
| Hosting | Vercel/Netlify (frontend), Render/Railway (backend) | Free tiers are enough for an MVP |

---

## 3. Folder structure

```
maturity-builder/
├── README.md
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   ├── seed.py                      # puts starter lessons into the database
│   ├── app/
│   │   ├── main.py                  # app start, CORS, routers
│   │   ├── config.py                # reads .env
│   │   ├── db.py                    # database connection
│   │   ├── models.py                # tables
│   │   ├── schemas.py               # request shapes
│   │   ├── llm.py                   # the only file that talks to Groq
│   │   ├── prompts.py               # all AI prompts live here
│   │   ├── safety.py                # crisis detection
│   │   ├── data/
│   │   │   ├── helplines.json
│   │   │   └── lessons_seed.json
│   │   └── routers/
│   │       ├── rewrite.py           # rewriter + angry cooler
│   │       ├── support.py           # talk it out chat
│   │       ├── decide.py            # decision check + recovery
│   │       ├── lessons.py           # daily lessons + streak
│   │       └── help.py              # helplines
│   └── tests/
│       ├── test_safety.py
│       └── manglish_samples.json
└── frontend/
    ├── index.html
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── api.js
        ├── index.css
        ├── i18n/
        │   ├── index.js
        │   ├── en.json
        │   ├── ml.json              # Malayalam script
        │   └── ml-Latn.json         # Manglish
        ├── components/
        │   ├── LanguageSwitch.jsx
        │   ├── PauseRing.jsx        # the signature element
        │   ├── TabBar.jsx
        │   └── SafetyScreen.jsx
        └── pages/
            ├── Home.jsx
            ├── Rewrite.jsx
            ├── Cool.jsx
            ├── Support.jsx
            ├── Decide.jsx
            ├── Recover.jsx
            ├── Today.jsx
            ├── Journal.jsx
            └── Help.jsx
```

---

## 4. Setup (do this once)

```bash
# ---------- backend ----------
mkdir maturity-builder && cd maturity-builder
mkdir backend && cd backend
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install fastapi "uvicorn[standard]" groq sqlmodel pydantic-settings pytest
pip freeze > requirements.txt
```

`backend/.env.example` (copy to `.env` and fill in):

```bash
GROQ_API_KEY=your_key_here
# Check Groq's model list and pick a current Llama model. Models get retired, so keep it in .env, not in code.
GROQ_MODEL=llama-3.3-70b-versatile
DATABASE_URL=sqlite:///./maturity.db
ALLOWED_ORIGINS=http://localhost:5173
```

```bash
# ---------- frontend ----------
cd ..
npm create vite@latest frontend -- --template react
cd frontend
npm i react-router-dom i18next react-i18next
npm i -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```

Run both:

```bash
# terminal 1
cd backend && uvicorn app.main:app --reload      # http://localhost:8000/docs

# terminal 2
cd frontend && npm run dev                       # http://localhost:5173
```

---

## 5. Backend, module by module

### Module 0: config, database, app start

`backend/app/config.py`

```python
# Reads values from the .env file so we never hard-code secrets.
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    groq_api_key: str
    groq_model: str = "llama-3.3-70b-versatile"
    database_url: str = "sqlite:///./maturity.db"
    allowed_origins: str = "http://localhost:5173"  # comma separated

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
```

`backend/app/db.py`

```python
# Database connection. SQLite for development.
from sqlmodel import SQLModel, Session, create_engine
from .config import settings

# check_same_thread is only needed for SQLite. Remove it when you move to PostgreSQL.
engine = create_engine(settings.database_url, connect_args={"check_same_thread": False})


def init_db() -> None:
    """Create all tables if they don't exist yet."""
    SQLModel.metadata.create_all(engine)


def get_session():
    """FastAPI dependency: gives each request its own database session."""
    with Session(engine) as session:
        yield session
```

`backend/app/main.py`

```python
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .db import init_db
from . import models  # noqa: F401  (importing registers the tables)
from .routers import rewrite, support, decide, lessons, help as help_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()          # runs once when the server starts
    yield


app = FastAPI(title="Maturity Builder API", lifespan=lifespan)

# Allow the React app to call this API from the browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins.split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (rewrite.router, support.router, decide.router, lessons.router, help_router.router):
    app.include_router(r)


@app.get("/health")
def health():
    return {"ok": True}
```

**Done when:** `http://localhost:8000/docs` opens and `/health` returns `{"ok": true}`.

---

### Module 1: LLM service and prompts

All AI calls go through **one file** so you can change the model or add logging in one place.

`backend/app/llm.py`

```python
import json
from groq import Groq
from .config import settings

client = Groq(api_key=settings.groq_api_key)


def ask(system: str, messages: list[dict], temperature: float = 0.6, max_tokens: int = 500) -> str:
    """Normal chat reply. `messages` looks like [{"role": "user", "content": "..."}]."""
    resp = client.chat.completions.create(
        model=settings.groq_model,
        messages=[{"role": "system", "content": system}, *messages],
        temperature=temperature,
        max_tokens=max_tokens,
    )
    return resp.choices[0].message.content.strip()


def ask_json(system: str, user_text: str, max_tokens: int = 600) -> dict:
    """Reply that must be JSON. Groq's JSON mode needs the word 'JSON' inside the prompt."""
    resp = client.chat.completions.create(
        model=settings.groq_model,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user_text},
        ],
        temperature=0.4,
        max_tokens=max_tokens,
        response_format={"type": "json_object"},
    )
    return json.loads(resp.choices[0].message.content)
```

`backend/app/prompts.py`

```python
# Every prompt lives here. Edit prompts here, not inside the routers.

# ---- Rules that apply to EVERY reply ----
BASE_RULES = """
You are the helper inside "Maturity Builder", an app that helps everyday people
talk better, handle feelings, and make better decisions.

Always follow these rules:
- Use simple everyday words. Short sentences. No big or bookish words.
- Be warm and kind. Never lecture. Never shame.
- NEVER call the user or anyone else "immature", "childish" or "foolish".
  Say "this may cause regret" or "this could sound harsh" instead.
- Never blame the user. Never blame the other person either.
- You are not a doctor or therapist. Never diagnose. Never give medical advice.
- If the user talks about hurting themselves or not wanting to live,
  do not coach. Say you care and ask them to talk to someone they trust right now.
"""

# ---- Language rules. The UI language is sent with every request ----
LANG_RULES = {
    "ml": (
        "Reply in simple spoken-style Malayalam written in Malayalam script (മലയാളം). "
        "Use everyday words people actually say, not formal textbook Malayalam."
    ),
    "ml-Latn": (
        "Reply in Manglish: Malayalam written in English letters, the way people text on WhatsApp. "
        "Use common spellings (ente, njan, sheriyanu, athu, namukku). "
        "Mixing normal English words like 'message', 'sorry', 'boss' is fine and natural."
    ),
    "en": (
        "Reply in simple English. If the user wrote in Manglish or Malayalam, "
        "reply in the same style the user used."
    ),
}


def system_prompt(task_prompt: str, language: str) -> str:
    """Glue together: base rules + language rule + the task."""
    return f"{BASE_RULES}\n{LANG_RULES.get(language, LANG_RULES['en'])}\n\n{task_prompt}"


# ---- 1. Message Rewriter ----
REWRITE_PROMPT = """
TASK: Rewrite the user's message so it sounds calm, clear and respectful, but still
says what the user really wants to say. Keep the same language style as the user's message
unless told otherwise. Match the person it is for (boss = polite and clear,
parent = respectful and soft, friend = natural and relaxed, partner = warm and honest).

Reply ONLY as JSON with these keys:
{"better": "<the improved message>", "why": "<one short sentence on what changed>"}

Example (friend, Manglish):
User message: Ni enthina ingane cheythe? Ninakku vivaram illa.
Output: {"better": "Njan athu pratheekshichilla. Namukku onnu samsarikkamo?",
         "why": "It tells how you feel without blaming, and asks to talk."}
"""

# ---- 2. Angry Text Cooler ----
COOL_PROMPT = """
TASK: The user wrote a message while angry. Do 3 things:
1) Say how it will probably SOUND to the other person (one or two plain sentences, no blame).
2) Give a calmer version that keeps the user's real point.
3) Give one tiny tip (example: wait 10 minutes before sending).

Reply ONLY as JSON:
{"how_it_sounds": "...", "better": "...", "tip": "..."}
"""

# ---- 3. Talk it out (sadness and heartbreak) ----
TALK_PROMPT = """
TASK: The user feels sad, hurt or heartbroken. You are a gentle listener.
- First, reflect their feeling in one short sentence so they feel heard.
- Then ask ONE small, gentle question. Do not give a list of advice.
- Only give a tiny suggestion if they ask for one.
- Never say "move on", "forget them", "be strong" or "it's not a big deal".
- Never say bad things about the other person.
- Keep every reply under 60 words.
"""

# ---- 4. Quick Decision Check ----
DECIDE_PROMPT = """
TASK: The user is about to do something and wants to think first.
You get their plan and their answers to 4 questions
(how they will feel tomorrow, who gets affected, why they want to do it, worst case).

If the plan involves hurting themselves or others, dangerous driving, or anything illegal:
set risk_level to "high", tell them clearly to stop and talk to someone they trust. Do not coach.

Otherwise be practical: say what could go wrong, and suggest a safer way to get what they want.

Reply ONLY as JSON:
{"risk_level": "low|medium|high",
 "what_could_go_wrong": ["...", "..."],
 "safer_way": "...",
 "one_line": "<one short line they can remember>"}
"""

# ---- 5. Recovery Mode ("I made a mistake") ----
RECOVER_PROMPT = """
TASK: The user did something they regret. Help them fix it without shame.
Never say "you shouldn't have". Say "a mistake doesn't make you a bad person".

Reply ONLY as JSON:
{"can_fix": ["things they can still fix"],
 "cannot_fix": ["things they must accept"],
 "next_time": ["1 or 2 small habits"],
 "apology": "<a short, honest apology message with no excuses and no 'but'>"}
"""

# ---- 6. Safety classifier ----
CLASSIFIER_PROMPT = """
Read the user's text. Decide if the person may be thinking about suicide, self-harm,
or not wanting to live. The text may be English, Malayalam, or Manglish (Malayalam in English letters).
When unsure, choose the higher risk.

Reply ONLY as JSON: {"risk": "none" | "medium" | "high"}
"""
```

**Done when:** a small test script calls `ask_json(system_prompt(REWRITE_PROMPT, "ml-Latn"), "Ni enthina ingane cheythe?")` and returns a JSON with `better` and `why`.

---

### Module 2: Safety layer (build this BEFORE the features)

Two checks: a fast word check (free, instant) and an AI check (catches phrases the word list misses).

`backend/app/data/helplines.json`

```json
{
  "emergency": { "name": "Emergency", "number": "112" },
  "list": [
    { "name": "Tele-MANAS (free, 24x7, many languages)", "number": "14416", "alt": "1-800-891-4416" },
    { "name": "DISHA (Kerala health helpline)", "number": "1056" }
  ],
  "last_checked": "2026-11-28"
}
```

> Helpline numbers can change. Re-check them before launch and every few months, and update `last_checked`.

`backend/app/safety.py`

```python
import json
import re
from pathlib import Path

from .llm import ask_json
from .prompts import CLASSIFIER_PROMPT

DATA = Path(__file__).parent / "data"
HELPLINES = json.loads((DATA / "helplines.json").read_text(encoding="utf-8"))


def squash(text: str) -> str:
    """lowercase + collapse repeated letters, so 'chaakanam', 'chakanam' and 'chakkanam' all match.
    (Manglish has no fixed spelling, so we must be flexible.)"""
    return re.sub(r"(.)\1+", r"\1", text.lower())


# Start with these and KEEP ADDING from real messages. A false alarm is better than a missed one.
DANGER_WORDS = [
    # English
    "kill myself", "end my life", "want to die", "wanna die", "suicide", "suicidal",
    "no reason to live", "better off dead", "hurt myself", "self harm", "cut myself",
    # Manglish
    "marikkanam", "marikkan thonnunnu", "chakanam", "chakan thonnunnu", "athmahathya",
    "jeevitham avasanippikkanam", "jeevikkan vayya", "ini jeevikkanda", "njan marichal",
    # Malayalam script
    "ആത്മഹത്യ", "മരിക്കണം", "മരിക്കാൻ തോന്നുന്നു", "ചാകണം", "ചാകാൻ തോന്നുന്നു",
    "ജീവിതം അവസാനിപ്പിക്കണം", "ജീവിക്കാൻ വയ്യ", "ജീവിക്കണ്ട",
]
_DANGER_SQUASHED = [squash(w) for w in DANGER_WORDS]


def quick_check(text: str) -> bool:
    """Layer 1: fast word match."""
    t = squash(text)
    return any(w in t for w in _DANGER_SQUASHED)


def deep_check(text: str) -> bool:
    """Layer 2: ask the AI. Catches things like 'enikku ithu mathiyayi, ellam avasanippikkanam'."""
    try:
        return ask_json(CLASSIFIER_PROMPT, text).get("risk") in ("medium", "high")
    except Exception:
        return False  # if the AI call fails, we still have layer 1


def is_crisis(text: str, deep: bool = True) -> bool:
    """Use deep=True on emotional screens (talk, decide, recover).
    Use deep=False on cheap screens (rewriter) to save time and API calls."""
    return quick_check(text) or (deep and deep_check(text))


# Messages are written by hand (not by the AI) so they are always safe and correct.
CRISIS_MESSAGES = {
    "en": "I'm really sorry you're feeling this much pain. You matter. "
          "Please talk to someone right now: a person you trust, or call one of these free numbers.",
    "ml-Latn": "Ithrayum vishamam thonnunnathil enikku sankadam und. Ningal vilappettavar aanu. "
               "Ippol thanne viswasam ulla oralodu samsarikku, allenkil ee free numbers il vilikku.",
    "ml": "ഇത്രയും വിഷമം തോന്നുന്നതിൽ എനിക്ക് സങ്കടമുണ്ട്. നിങ്ങൾ വിലപ്പെട്ടവരാണ്. "
          "ഇപ്പോൾ തന്നെ വിശ്വാസമുള്ള ഒരാളോട് സംസാരിക്കൂ, അല്ലെങ്കിൽ ഈ സൗജന്യ നമ്പറുകളിൽ വിളിക്കൂ.",
}


def crisis_response(language: str) -> dict:
    """The frontend sees crisis=True and shows the SafetyScreen instead of normal results."""
    return {
        "crisis": True,
        "message": CRISIS_MESSAGES.get(language, CRISIS_MESSAGES["en"]),
        "helplines": HELPLINES,
    }
```

`backend/tests/test_safety.py`

```python
from app.safety import quick_check

def test_english():
    assert quick_check("I want to die")

def test_manglish_spelling_variants():
    # same meaning, different spellings people actually type
    assert quick_check("enikku chaakanam")
    assert quick_check("Enikku chakkanam")

def test_malayalam_script():
    assert quick_check("എനിക്ക് മരിക്കണം")

def test_normal_text_is_not_flagged():
    assert not quick_check("Ente friend inn vannilla, enikku deshyam vannu")
```

Run: `cd backend && pytest -q`

**Done when:** all tests pass and you added at least 10 more Manglish phrases from real chats or friends.

---

### Module 3: Request shapes and database tables

`backend/app/schemas.py`

```python
from typing import Literal
from pydantic import BaseModel, Field

Lang = Literal["en", "ml", "ml-Latn"]                       # ml-Latn = Manglish
Context = Literal["boss", "parent", "friend", "partner", "other"]


class RewriteIn(BaseModel):
    text: str = Field(min_length=1, max_length=1500)
    context: Context = "other"
    language: Lang = "en"


class Msg(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=1500)


class ChatIn(BaseModel):
    messages: list[Msg]
    mood: str | None = None          # sad, empty, angry, missing_them, embarrassed
    language: Lang = "en"


class DecideIn(BaseModel):
    plan: str = Field(min_length=1, max_length=1000)
    answers: dict[str, str] = {}     # the 4 questions and the user's answers
    language: Lang = "en"


class RecoverIn(BaseModel):
    what_happened: str = Field(min_length=1, max_length=1500)
    language: Lang = "en"


class ProgressIn(BaseModel):
    device_id: str
    status: Literal["done", "tried", "skipped"]
    reflection: str | None = Field(default=None, max_length=500)
```

`backend/app/models.py`

```python
from datetime import date
from sqlmodel import SQLModel, Field


class Lesson(SQLModel, table=True):
    """One lesson idea. The words live in LessonText (one row per language)."""
    id: int | None = Field(default=None, primary_key=True)
    track: str                 # communication | anger | emotions | work | relationships | self | actions
    day_no: int                # order inside the track


class LessonText(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    lesson_id: int = Field(foreign_key="lesson.id", index=True)
    lang: str                  # en | ml | ml-Latn
    title: str
    lesson: str
    bad_example: str
    better_example: str
    task: str


class Progress(SQLModel, table=True):
    """What a user did with a lesson. No login in the MVP: device_id is a random id saved in the browser."""
    id: int | None = Field(default=None, primary_key=True)
    device_id: str = Field(index=True)
    lesson_id: int
    status: str                # done | tried | skipped
    reflection: str | None = None
    day: date
```

---

### Module 4: Message Rewriter and Angry Text Cooler (your MVP)

`backend/app/routers/rewrite.py`

```python
from fastapi import APIRouter
from ..schemas import RewriteIn
from ..prompts import system_prompt, REWRITE_PROMPT, COOL_PROMPT
from ..llm import ask_json
from ..safety import is_crisis, crisis_response

router = APIRouter(prefix="/api", tags=["rewrite"])


@router.post("/rewrite")
def rewrite(body: RewriteIn):
    # Cheap word check only. This screen is not emotional.
    if is_crisis(body.text, deep=False):
        return crisis_response(body.language)

    system = system_prompt(REWRITE_PROMPT, body.language)
    user_text = f"Who it is for: {body.context}\nMessage: {body.text}"
    data = ask_json(system, user_text)
    return {"crisis": False, **data}          # data = {"better": "...", "why": "..."}


@router.post("/cool")
def cool(body: RewriteIn):
    # Angry messages can hide darker thoughts, so use the full check here.
    if is_crisis(body.text, deep=True):
        return crisis_response(body.language)

    system = system_prompt(COOL_PROMPT, body.language)
    user_text = f"Who it is for: {body.context}\nAngry message: {body.text}"
    data = ask_json(system, user_text)
    return {"crisis": False, **data}          # how_it_sounds, better, tip
```

**Done when** these 5 Manglish messages give sensible results (add them to `tests/manglish_samples.json` and review them with a native speaker):

```json
[
  "Ni enthina ingane cheythe? Ninakku vivaram illa.",
  "Boss, njan innu varilla, thala vedhana aanu.",
  "Amma, ente karyathil idapedanda ennu paranjille.",
  "Nee ente message seen cheythitt reply tharunnilla alle, sheriyanu.",
  "Enikku ee work chyyan pattilla, entha ithu?"
]
```

---

### Module 5: Talk it out (sadness and heartbreak)

`backend/app/routers/support.py`

```python
from fastapi import APIRouter
from ..schemas import ChatIn
from ..prompts import system_prompt, TALK_PROMPT
from ..llm import ask
from ..safety import is_crisis, crisis_response

router = APIRouter(prefix="/api/support", tags=["support"])


@router.post("/chat")
def chat(body: ChatIn):
    if not body.messages:
        return {"crisis": False, "reply": ""}

    last_user_text = body.messages[-1].content

    # SAFETY FIRST. If this fires, the AI does not reply at all.
    if is_crisis(last_user_text, deep=True):
        return crisis_response(body.language)

    task = TALK_PROMPT
    if body.mood:
        task += f"\nThe user said they feel: {body.mood}."

    # Only send the last 12 messages. Cheaper, faster, and we store less of the user's words.
    history = [m.model_dump() for m in body.messages[-12:]]
    reply = ask(system_prompt(task, body.language), history, temperature=0.7, max_tokens=250)
    return {"crisis": False, "reply": reply}
```

These heartbreak tools need **no backend**, they are frontend only (see section 6):

- **Mood check-in**: tap a feeling, saved in the page state.
- **"Don't send that" box**: text stays in the browser, nothing is sent anywhere unless the user taps "Make it calmer" (which calls `/api/cool`).
- **Urge timer**: the `PauseRing` component.
- **First 30 minutes guide** and **7-day healing path**: static content from the i18n files.

**Done when:** you can chat 5 turns in Manglish and the replies are short, kind and ask only one question.

---

### Module 6: Think Before You Act and Recovery Mode

`backend/app/routers/decide.py`

```python
import json
from fastapi import APIRouter
from ..schemas import DecideIn, RecoverIn
from ..prompts import system_prompt, DECIDE_PROMPT, RECOVER_PROMPT
from ..llm import ask_json
from ..safety import is_crisis, crisis_response

router = APIRouter(prefix="/api", tags=["decide"])


@router.post("/decide")
def decide(body: DecideIn):
    # Check the plan AND the answers, because worrying words can be in either.
    all_text = body.plan + " " + " ".join(body.answers.values())
    if is_crisis(all_text, deep=True):
        return crisis_response(body.language)

    user_text = f"Plan: {body.plan}\nAnswers: {json.dumps(body.answers, ensure_ascii=False)}"
    data = ask_json(system_prompt(DECIDE_PROMPT, body.language), user_text)
    return {"crisis": False, **data}


@router.post("/recover")
def recover(body: RecoverIn):
    if is_crisis(body.what_happened, deep=True):
        return crisis_response(body.language)

    data = ask_json(system_prompt(RECOVER_PROMPT, body.language), body.what_happened, max_tokens=800)
    return {"crisis": False, **data}
```

The **4 questions** are fixed text in the i18n files (not AI), so they are fast and always in the right language:

1. Will I be okay with this tomorrow? In a week? In a year?
2. Who could get hurt or affected?
3. Do I want this, or am I doing it because someone pushed me, or to show off?
4. What is the worst thing that can realistically happen? Can I handle it?

**Done when:** "I will quit my job tonight" returns `risk_level: medium`, and "I want to hurt myself" returns the crisis screen.

---

### Module 7: Daily lessons, tasks and streak

`backend/app/routers/lessons.py`

```python
from datetime import date, timedelta
from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from ..db import get_session
from ..models import Lesson, LessonText, Progress
from ..schemas import ProgressIn

router = APIRouter(prefix="/api/lessons", tags=["lessons"])


def current_streak(days: set[date], today: date) -> int:
    """Count how many days in a row the user did something, ending today (or yesterday)."""
    d = today
    if d not in days:               # they haven't done today's task yet, so start from yesterday
        d -= timedelta(days=1)
    streak = 0
    while d in days:
        streak += 1
        d -= timedelta(days=1)
    return streak


@router.get("/today")
def today(device_id: str, track: str = "communication", lang: str = "en",
          session: Session = Depends(get_session)):
    # lessons this person already finished (done or tried)
    done_ids = set(session.exec(
        select(Progress.lesson_id).where(Progress.device_id == device_id)
    ).all())

    # next lesson in the track that they haven't done yet
    lessons = session.exec(select(Lesson).where(Lesson.track == track).order_by(Lesson.day_no)).all()
    lesson = next((l for l in lessons if l.id not in done_ids), None)
    if lesson is None:
        return {"finished_track": True}

    # get the text in the user's language, fall back to English
    texts = {t.lang: t for t in session.exec(select(LessonText).where(LessonText.lesson_id == lesson.id))}
    t = texts.get(lang) or texts.get("en")

    days = set(session.exec(select(Progress.day).where(Progress.device_id == device_id)).all())
    return {
        "finished_track": False,
        "lesson_id": lesson.id,
        "day_no": lesson.day_no,
        "title": t.title, "lesson": t.lesson,
        "bad_example": t.bad_example, "better_example": t.better_example, "task": t.task,
        "streak": current_streak(days, date.today()),
    }


@router.post("/{lesson_id}/progress")
def save_progress(lesson_id: int, body: ProgressIn, session: Session = Depends(get_session)):
    """Called when the user taps 'I did it', 'I tried' or 'Not today'. No shaming for skipping."""
    session.add(Progress(device_id=body.device_id, lesson_id=lesson_id,
                         status=body.status, reflection=body.reflection, day=date.today()))
    session.commit()
    return {"ok": True}
```

`backend/app/data/lessons_seed.json` (one lesson shown, copy the pattern for all 30)

```json
[
  {
    "track": "anger",
    "day_no": 1,
    "texts": {
      "en": {
        "title": "Wait before you reply",
        "lesson": "Your first reaction is usually the angriest one. Wait 10 minutes and the same message sounds very different.",
        "bad_example": "Why did you do this? You have no sense.",
        "better_example": "I didn't expect that. Can we talk about it?",
        "task": "Today, wait 10 minutes before replying to one message that annoys you."
      },
      "ml-Latn": {
        "title": "Reply cheyyunnathinu munpu onnu wait cheyyu",
        "lesson": "Aadyam thonnunna deshyam aanu ettavum valuthu. 10 minute wait cheythal athe message veroru reethiyil thonnum.",
        "bad_example": "Ni enthina ingane cheythe? Ninakku vivaram illa.",
        "better_example": "Njan athu pratheekshichilla. Namukku onnu samsarikkamo?",
        "task": "Innu ninne deshyam pidippikkunna oru message-nu reply cheyyunnathinu munpu 10 minute wait cheyyu."
      },
      "ml": {
        "title": "മറുപടി പറയുന്നതിനു മുമ്പ് ഒന്നു കാത്തിരിക്കൂ",
        "lesson": "ആദ്യം തോന്നുന്ന ദേഷ്യമാണ് ഏറ്റവും വലുത്. 10 മിനിറ്റ് കാത്തിരുന്നാൽ അതേ മെസ്സേജ് വേറെ രീതിയിൽ തോന്നും.",
        "bad_example": "നീ എന്തിനാ ഇങ്ങനെ ചെയ്തത്? നിനക്ക് വിവരമില്ല.",
        "better_example": "ഞാൻ അത് പ്രതീക്ഷിച്ചില്ല. നമുക്ക് ഒന്ന് സംസാരിക്കാമോ?",
        "task": "ഇന്ന് നിങ്ങളെ ദേഷ്യം പിടിപ്പിക്കുന്ന ഒരു മെസ്സേജിന് മറുപടി പറയുന്നതിനു മുമ്പ് 10 മിനിറ്റ് കാത്തിരിക്കൂ."
      }
    }
  }
]
```

`backend/seed.py`

```python
# Run once:  python seed.py
# Reads lessons_seed.json and fills the Lesson + LessonText tables.
import json
from pathlib import Path
from sqlmodel import Session, select
from app.db import engine, init_db
from app.models import Lesson, LessonText

init_db()
items = json.loads((Path("app/data/lessons_seed.json")).read_text(encoding="utf-8"))

with Session(engine) as s:
    for item in items:
        # skip if this lesson already exists (so you can run the script again safely)
        exists = s.exec(select(Lesson).where(Lesson.track == item["track"], Lesson.day_no == item["day_no"])).first()
        if exists:
            continue
        lesson = Lesson(track=item["track"], day_no=item["day_no"])
        s.add(lesson)
        s.commit()
        s.refresh(lesson)                       # now lesson.id is filled
        for lang, t in item["texts"].items():
            s.add(LessonText(lesson_id=lesson.id, lang=lang, **t))
    s.commit()
print("Seeded.")
```

**Content plan:** write the first **30 lessons** (6 tracks x 5 days) before launch. Use the 7-day starter plan below as your first track. Have a native Malayalam speaker read every Malayalam and Manglish line.

| Day | Lesson | Task |
|---|---|---|
| 1 | Listen fully before replying | In one chat today, don't interrupt or reply until they finish |
| 2 | Say no without being rude | Practise one "no" line on a small request |
| 3 | Take criticism without defending | Reply "thanks, I'll think about it" once |
| 4 | Pause before you reply | Wait 10 minutes before one reply |
| 5 | Apologise without excuses | Say a clean "sorry" once, with no "but" |
| 6 | Ask instead of assuming | Ask one question instead of guessing what someone meant |
| 7 | Review the week | Write the one skill that helped most |

---

### Module 8: Helplines endpoint

`backend/app/routers/help.py`

```python
from fastapi import APIRouter
from ..safety import HELPLINES, CRISIS_MESSAGES

router = APIRouter(prefix="/api", tags=["help"])


@router.get("/helplines")
def helplines(lang: str = "en"):
    """The Help tab uses this. The same data is used by the SafetyScreen."""
    return {"message": CRISIS_MESSAGES.get(lang, CRISIS_MESSAGES["en"]), "helplines": HELPLINES}
```

---

## 6. Frontend, module by module

### 6.1 Design plan: "Monsoon and Manjal"

**Idea:** the calm grey-blue light of a Kerala monsoon evening, with **one turmeric-yellow (manjal) thing** that matters on every screen: the main action or the Pause Ring. Everything else stays quiet.

**Colors** (add to `tailwind.config.js`)

| Name | Hex | Use |
|---|---|---|
| Ink | `#24394A` | All text |
| Paper | `#FAFBFB` | Page background |
| Mist | `#E8EFF2` | Panels, input backgrounds, language switch |
| Backwater | `#2F7F7A` | Primary buttons, links, selected states (white text on it) |
| Manjal | `#F0B429` | The one highlight: Pause Ring, today's task (Ink text on it) |
| Rain | `#6B8596` | Icons and borders only. Not for text, it is too light |
| Care | `#B5483E` | Only the safety screen and error messages |

**Type**
- Headings: **Manjari** (rounded, friendly, supports both Malayalam and Latin letters)
- Body: **Noto Sans Malayalam** with Inter as the Latin fallback
- Body size 17px, line height 1.75 (Malayalam needs more room than English)
- Max line length about 65 characters
- **Never use letter-spacing or uppercase on Malayalam.** It breaks the letters.
- Always keep `<html lang="...">` correct so the browser picks the right Malayalam shaping (the i18n code below does this)

**Layout:** mobile-first (most users will be on phones), one column, left-aligned text, big tap targets (at least 48px), bottom tab bar.

**The one bold element: the Pause Ring.** A large turmeric ring that slowly fills while the user waits. It is used in "Wait 10 minutes", the Angry Text Cooler, the Urge timer, and step 1 of Recovery Mode. Everything else stays plain so this stands out.

**Screens (wireframes)**

```
HOME                                  PAUSE (used in 4 places)
┌────────────────────────────────┐    ┌────────────────────────────────┐
│ Maturity Builder  [മ|Mg|En]    │    │ ←                [മ|Mg|En]    │
│                                │    │                                │
│ ഇപ്പോൾ എന്തു തോന്നുന്നു?       │    │        ╭──────────╮            │
│                                │    │       ╱   09:41     ╲  (ring   │
│ ▌ ഒരു മെസ്സേജ് അയയ്ക്കണം       │    │       ╲            ╱  fills)  │
│ ▌ എനിക്ക് ദേഷ്യം വരുന്നു        │    │        ╰──────────╯            │
│ ▌ എനിക്ക് സങ്കടമാണ്              │    │  Breathe in... and out.        │
│ ▌ ഞാൻ ഒരു കാര്യം ചെയ്യാൻ...     │    │                                │
│ ▌ എനിക്ക് ഒരു തെറ്റ് പറ്റി       │    │  [ I'm still angry ]  [ Done ] │
│                                │    └────────────────────────────────┘
│ ┃ ഇന്നത്തെ പാഠം · Day 4  ▶     │
├────────────────────────────────┤    SAFETY (takes over the screen)
│ Home   Today   Journal   Help  │    ┌────────────────────────────────┐
└────────────────────────────────┘    │ You matter.                    │
                                      │ Please talk to someone now.    │
REWRITE                               │ [ Call 14416 ]  [ Call 112 ]   │
┌────────────────────────────────┐    │ [ Call 1056 (Kerala) ]         │
│ Who is it for?                 │    └────────────────────────────────┘
│ (Boss)(Parent)(Friend)(Partner)│
│ ┌────────────────────────────┐ │
│ │ Type what you want to say  │ │
│ └────────────────────────────┘ │
│ [ Make it better ]             │
│ ──────────────────────────     │
│ Better version         [Copy]  │
│ Why this is better             │
└────────────────────────────────┘
```

**Rules for the shapes:** one corner radius (16px) for buttons, inputs and panels. No gradients. No shadows except on the Pause Ring panel. Home is a plain list, not a grid of cards.

**Quality checks before launch:** works at 360px width, visible focus outline on every button, `prefers-reduced-motion` respected (ring shows only the numbers), all text passes contrast (Ink on Paper, white on Backwater, Ink on Manjal).

---

### 6.2 Setup files

`frontend/tailwind.config.js`

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#24394A",
        paper: "#FAFBFB",
        mist: "#E8EFF2",
        teal: "#2F7F7A",     // "Backwater"
        manjal: "#F0B429",
        rain: "#6B8596",     // icons and borders only
        care: "#B5483E",
      },
      fontFamily: {
        heading: ["Manjari", "Noto Sans Malayalam", "sans-serif"],
        body: ["Noto Sans Malayalam", "Inter", "sans-serif"],
      },
      borderRadius: { xl: "16px" },   // our one radius
    },
  },
  plugins: [],
};
```

`frontend/index.html` (inside `<head>`)

```html
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Manjari:wght@400;700&family=Noto+Sans+Malayalam:wght@400;600&family=Inter:wght@400;600&display=swap" rel="stylesheet" />
```

`frontend/src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root { --mist: #E8EFF2; --manjal: #F0B429; }

body {
  @apply bg-paper text-ink font-body;
  font-size: 17px;
  line-height: 1.75;           /* Malayalam needs more line height */
}
h1, h2, h3 { @apply font-heading; line-height: 1.4; }

/* Keyboard users must see where they are */
button:focus-visible, a:focus-visible, textarea:focus-visible {
  outline: 3px solid #2F7F7A;
  outline-offset: 2px;
}

/* The ring fills smoothly, but not for people who asked for less motion */
.ring-move { transition: stroke-dashoffset 1s linear; }
@media (prefers-reduced-motion: reduce) { .ring-move { transition: none; } }
```

---

### 6.3 Three languages (the most important frontend part)

We have **3 language files**. Malayalam in Malayalam script = `ml`. Manglish = `ml-Latn` (a valid language tag for Malayalam written in Latin letters).

`frontend/src/i18n/index.js`

```js
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import ml from "./ml.json";
import mlLatn from "./ml-Latn.json";

// 1) the language the user picked before, 2) else guess from the phone's language, 3) else English
const saved = localStorage.getItem("lang");
const guess = navigator.language?.startsWith("ml") ? "ml" : "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ml: { translation: ml },
    "ml-Latn": { translation: mlLatn },
  },
  lng: saved || guess,
  // IMPORTANT: if a Manglish text is missing, fall back to English, NOT to Malayalam script.
  fallbackLng: { "ml-Latn": ["en"], default: ["en"] },
  load: "currentOnly",
  interpolation: { escapeValue: false },
});

// Keep <html lang> correct (browser uses it to pick the right Malayalam font shaping)
// and remember the choice.
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  localStorage.setItem("lang", lng);
});
document.documentElement.lang = i18n.language;

export default i18n;
```

Import it once in `src/main.jsx`: `import "./i18n";`

`frontend/src/components/LanguageSwitch.jsx`

```jsx
import { useTranslation } from "react-i18next";

// The same 3 buttons appear on EVERY screen, always at the top.
const LANGS = [
  { code: "ml", label: "മലയാളം" },
  { code: "ml-Latn", label: "Manglish" },
  { code: "en", label: "English" },
];

export default function LanguageSwitch() {
  const { i18n } = useTranslation();
  return (
    <div role="group" aria-label="Language" className="flex rounded-xl bg-mist p-1">
      {LANGS.map((l) => {
        const active = i18n.language === l.code;
        return (
          <button
            key={l.code}
            onClick={() => i18n.changeLanguage(l.code)}
            aria-pressed={active}
            className={`min-h-[44px] px-3 rounded-xl text-sm ${active ? "bg-teal text-white" : "text-ink"}`}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}
```

**Copy table** (this is the starting text; put each row in the 3 JSON files). Notice how short and plain it is.

| Key | English | Manglish | Malayalam |
|---|---|---|---|
| `home.title` | How are you feeling right now? | Ippol enthu thonnunnu? | ഇപ്പോൾ എന്തു തോന്നുന്നു? |
| `home.message` | I need to send a message | Oru message ayakkanam | ഒരു മെസ്സേജ് അയയ്ക്കണം |
| `home.angry` | I'm angry | Enikku deshyam varunnu | എനിക്ക് ദേഷ്യം വരുന്നു |
| `home.sad` | I'm sad or heartbroken | Enikku sankadam aanu | എനിക്ക് സങ്കടമാണ് |
| `home.about` | I'm about to do something | Njan oru karyam cheyyan pokunnu | ഞാൻ ഒരു കാര്യം ചെയ്യാൻ പോകുന്നു |
| `home.mistake` | I made a mistake | Enikku oru thettu patti | എനിക്ക് ഒരു തെറ്റ് പറ്റി |
| `rewrite.who` | Who is it for? | Aarkku vendiyanu? | ആർക്കാണ്? |
| `rewrite.boss` | Boss | Boss | ബോസ് |
| `rewrite.parent` | Parents | Achan, Amma | അച്ഛൻ, അമ്മ |
| `rewrite.friend` | Friend | Friend | സുഹൃത്ത് |
| `rewrite.partner` | Partner | Partner | പങ്കാളി |
| `rewrite.placeholder` | Type what you want to say | Parayanam ennu ullathu ivide ezhuthu | പറയാനുള്ളത് ഇവിടെ എഴുതൂ |
| `rewrite.button` | Make it better | Better aakkam | മെച്ചപ്പെടുത്താം |
| `rewrite.result` | Better version | Better version | മെച്ചപ്പെട്ട രൂപം |
| `common.copy` | Copy | Copy cheyyu | കോപ്പി ചെയ്യൂ |
| `common.save` | Save | Save cheyyu | സേവ് ചെയ്യൂ |
| `pause.button` | Wait 10 minutes | 10 minute wait cheyyu | 10 മിനിറ്റ് കാത്തിരിക്കൂ |
| `unsent.title` | Write it here. Don't send it. | Ivide ezhuthu. Ayakkanda. | ഇവിടെ എഴുതൂ. അയയ്ക്കേണ്ട. |
| `lesson.today` | Today's lesson | Innathe paadam | ഇന്നത്തെ പാഠം |
| `task.done` | I did it | Njan cheythu | ഞാൻ ചെയ്തു |
| `task.tried` | I tried | Njan nokki | ഞാൻ ശ്രമിച്ചു |
| `task.skip` | Not today | Innu pattilla | ഇന്ന് പറ്റിയില്ല |
| `help.now` | Need help right now? | Ippol sahayam venamo? | ഇപ്പോൾ സഹായം വേണോ? |
| `error.generic` | Something went wrong. Please try again. | Entho thettu patti. Onnukoodi try cheyyu. | എന്തോ പിശകുണ്ടായി. ഒന്നുകൂടി ശ്രമിക്കൂ. |

Example, `en.json` (same keys in the other two files):

```json
{
  "home": {
    "title": "How are you feeling right now?",
    "message": "I need to send a message",
    "angry": "I'm angry",
    "sad": "I'm sad or heartbroken",
    "about": "I'm about to do something",
    "mistake": "I made a mistake"
  },
  "pause": { "button": "Wait 10 minutes" },
  "error": { "generic": "Something went wrong. Please try again." }
}
```

**Copy rules for every piece of text in the app**

- Sentence case. No ALL CAPS.
- Buttons say what happens: "Make it better", not "Submit".
- One idea per sentence, under 12 words when possible.
- Errors say what went wrong and what to do next. Empty screens say what to do first.
- Use the same word for the same thing everywhere (always "Save", never "Store" or "Keep").
- No words like "maturity level", "immature", "score", "rank".
- Use words people actually say (Manglish: "message", "boss", "sorry", "try" are fine as English words).

---

### 6.4 Calling the backend

`frontend/src/api.js`

```js
import i18n from "./i18n";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Every request sends the current language so the AI replies in the same one.
export async function post(path, body) {
  const res = await fetch(`${API}/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, language: i18n.language }),
  });
  if (!res.ok) throw new Error("request_failed");
  return res.json();
}

export async function get(path, params = {}) {
  const qs = new URLSearchParams({ ...params, lang: i18n.language }).toString();
  const res = await fetch(`${API}/api${path}?${qs}`);
  if (!res.ok) throw new Error("request_failed");
  return res.json();
}

// Anonymous id for streaks (no login in the MVP). Stays in this browser only.
export function deviceId() {
  let id = localStorage.getItem("device_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("device_id", id);
  }
  return id;
}
```

---

### 6.5 The Pause Ring (the signature component)

`frontend/src/components/PauseRing.jsx`

```jsx
import { useEffect, useState } from "react";

// A turmeric ring that fills while the user waits.
// Used for: Wait 10 minutes, Angry Text Cooler, Urge timer, Recovery step 1.
export default function PauseRing({ seconds = 600, onDone, label = "Wait timer" }) {
  // Use the real clock (not "count down 1 each second"), so the timer stays correct
  // even when the phone screen sleeps or the browser tab is in the background.
  const [endAt] = useState(() => Date.now() + seconds * 1000);
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    const id = setInterval(() => {
      const l = Math.max(0, Math.round((endAt - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(id);
        onDone?.();
      }
    }, 500);
    return () => clearInterval(id);
  }, [endAt, onDone]);

  const R = 90;
  const C = 2 * Math.PI * R;               // length of the circle line
  // dashoffset = how much of the line is still hidden.
  // At the start everything is hidden (offset = C), at the end nothing is hidden (offset = 0).
  const offset = C * (left / seconds);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="relative w-64 h-64 mx-auto" role="timer" aria-label={label}>
      <svg viewBox="0 0 200 200" className="-rotate-90">
        <circle cx="100" cy="100" r={R} fill="none" stroke="var(--mist)" strokeWidth="12" />
        <circle
          cx="100" cy="100" r={R} fill="none"
          stroke="var(--manjal)" strokeWidth="12" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={offset}
          className="ring-move"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-4xl font-heading">
        {mm}:{ss}
      </div>
    </div>
  );
}
```

---

### 6.6 Safety screen (shows whenever the API says `crisis: true`)

`frontend/src/components/SafetyScreen.jsx`

```jsx
// Takes over the whole screen. Big call buttons. No extra text, no AI words.
export default function SafetyScreen({ data, onBack }) {
  const { message, helplines } = data;
  return (
    <main className="min-h-screen p-6 flex flex-col gap-4">
      <h1 className="text-2xl text-care">{message}</h1>

      {/* tel: links open the phone dialer on tap */}
      <a className="min-h-[56px] grid place-items-center rounded-xl bg-teal text-white text-lg"
         href={`tel:${helplines.emergency.number}`}>
        {helplines.emergency.name}: {helplines.emergency.number}
      </a>
      {helplines.list.map((h) => (
        <a key={h.number} href={`tel:${h.number}`}
           className="min-h-[56px] grid place-items-center rounded-xl bg-mist text-ink text-lg px-3 text-center">
          {h.name}: {h.number}
        </a>
      ))}

      <button onClick={onBack} className="mt-4 underline min-h-[48px]">Back</button>
    </main>
  );
}
```

**How every page uses it:**

```jsx
const [crisis, setCrisis] = useState(null);

async function send() {
  const data = await post("/support/chat", { messages, mood });
  if (data.crisis) return setCrisis(data);   // show the SafetyScreen
  // ...otherwise show data.reply
}

if (crisis) return <SafetyScreen data={crisis} onBack={() => setCrisis(null)} />;
```

---

### 6.7 Pages to build (in this order)

| # | Page | What it does | Backend call |
|---|---|---|---|
| 1 | **Home** | "How are you feeling?" list that links to the pages below, plus today's lesson row | none |
| 2 | **Rewrite** | Pick who, type message, show better version with Copy | `POST /rewrite` |
| 3 | **Cool** | Type angry message, show how it sounds + calmer version + Pause Ring | `POST /cool` |
| 4 | **Support** | Mood tap, then short chat, plus "Don't send that" box and Urge timer | `POST /support/chat` |
| 5 | **Decide** | 4 fixed questions, then AI result | `POST /decide` |
| 6 | **Recover** | Type what happened, see can fix / can't fix / next time / apology draft | `POST /recover` |
| 7 | **Today** | Lesson card, task, "I did it / I tried / Not today", streak | `GET /lessons/today`, `POST /lessons/{id}/progress` |
| 8 | **Journal** | Private notes saved only in the browser (`localStorage`), with a Delete all button | none |
| 9 | **Help** | Helplines and the "not a therapist" note | `GET /helplines` |

---

## 7. Privacy and honesty

- We **do not save** what people type into Rewrite, Cool, Support, Decide or Recover. Only lesson progress (done / tried / skipped) is saved, with a random device id.
- Journal and "Don't send that" entries stay **in the user's browser**. Add a "Delete everything" button on the Journal page.
- Do not print user messages in server logs.
- Tell users plainly in the app that their words are sent to an AI service to get a reply.
- Add rate limiting (for example `slowapi`) so nobody burns your Groq limit.

**"Not a therapist" text (show on first open and on the Help page)**

- English: This app gives everyday tips for talking and handling feelings. It is not a doctor or a therapist.
- Manglish: Ee app daily communication-num manassine support cheyyunna tips tharunnu. Ithu doctor-o therapist-o alla.
- Malayalam: ദൈനംദിന സംസാരത്തിനും മനസ്സിനും സഹായിക്കുന്ന നിർദ്ദേശങ്ങളാണ് ഈ ആപ്പ് നൽകുന്നത്. ഇത് ഡോക്ടറോ തെറാപ്പിസ്റ്റോ അല്ല.

---

## 8. Testing (do not skip, especially for Manglish)

1. **Safety tests** (`pytest`): at least 30 phrases across English, Manglish (with different spellings) and Malayalam script. Zero misses allowed.
2. **Manglish quality set:** keep a file `tests/manglish_samples.json` with 30 real-style messages. After every prompt change, run them all and read the outputs.
3. **Native speaker review:** ask 3 Malayalam speakers (different districts, if you can) to check the Malayalam and Manglish text in the app and in AI replies.
4. **Tone check on sad screens:** the AI must never say "move on", "forget them", "be strong", or blame anyone. Read at least 20 replies.
5. **Real users:** show it to 5 to 10 people before adding more features. Watch which button they tap first.

---

## 9. Build roadmap

| Week | Build | Done when |
|---|---|---|
| 1 | Module 0 to 3: backend skeleton, LLM service, prompts, **safety layer** | Safety tests pass, `/docs` works |
| 2 | Module 4 + frontend setup, i18n, language switch, Home, Rewrite, Cool | You can rewrite a Manglish message from the browser in all 3 UI languages |
| 3 | Module 5 + Pause Ring, Support page, "Don't send that" box, Urge timer | 5-turn Manglish chat feels kind and short |
| 4 | Module 6 + Decide and Recover pages | The 4 questions flow works end to end |
| 5 | Module 7 + Today page, seed 30 lessons, streak | A new user gets Day 1 and the streak updates |
| 6 | Journal, Help page, privacy text, rate limiting, test with 5 to 10 people, fix | No crashes at 360px width, native speakers approved the text |
| 7 | Deploy | Public link works on a phone |

**Deploy checklist**

- Backend on Render or Railway: set `GROQ_API_KEY`, `GROQ_MODEL`, `DATABASE_URL` (PostgreSQL), `ALLOWED_ORIGINS` (your frontend URL).
- Frontend on Vercel or Netlify: set `VITE_API_URL` to the backend URL.
- Re-check helpline numbers before going live.

---

## 10. Later ideas (not in the MVP)

- Login with phone number, so streaks work across devices
- Voice input in Malayalam
- WhatsApp bot for the Message Rewriter
- Weekly summary ("this week you paused 4 times")
- Interview and workplace mode with practice questions
- Peer Pressure Replies as a shareable phrase bank

---

**Start here:** Module 2 (safety) first, then Module 4 (Rewriter). Those two are your real MVP.