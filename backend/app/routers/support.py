from fastapi import APIRouter, Request
from ..config import settings
from ..limiter import limiter
from ..schemas import ChatIn
from ..prompts import system_prompt, TALK_PROMPT
from ..llm import ask
from ..safety import is_crisis, crisis_response

router = APIRouter(prefix="/api/support", tags=["support"])


@router.post("/chat")
@limiter.limit(settings.rate_limit)
def chat(request: Request, body: ChatIn):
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
    reply = ask(system_prompt(task, body.language), history, temperature=0.7, max_tokens=500)
    return {"crisis": False, "reply": reply}
