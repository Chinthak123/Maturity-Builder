from fastapi import APIRouter, Request
from ..config import settings
from ..limiter import limiter
from ..schemas import RewriteIn
from ..prompts import system_prompt, REWRITE_PROMPT, COOL_PROMPT
from ..llm import ask_json
from ..safety import is_crisis, crisis_response

router = APIRouter(prefix="/api", tags=["rewrite"])


@router.post("/rewrite")
@limiter.limit(settings.rate_limit)
def rewrite(request: Request, body: RewriteIn):
    # Cheap word check only. This screen is not emotional.
    if is_crisis(body.text, deep=False):
        return crisis_response(body.language)

    system = system_prompt(REWRITE_PROMPT, body.language)
    user_text = f"Who it is for: {body.context}\nMessage: {body.text}"
    data = ask_json(system, user_text)
    return {"crisis": False, **data}          # data = {"better": "...", "why": "..."}


@router.post("/cool")
@limiter.limit(settings.rate_limit)
def cool(request: Request, body: RewriteIn):
    # Angry messages can hide darker thoughts, so use the full check here.
    if is_crisis(body.text, deep=True):
        return crisis_response(body.language)

    system = system_prompt(COOL_PROMPT, body.language)
    user_text = f"Who it is for: {body.context}\nAngry message: {body.text}"
    data = ask_json(system, user_text)
    return {"crisis": False, **data}          # how_it_sounds, better, tip
