import json
from fastapi import APIRouter, Request
from ..config import settings
from ..limiter import limiter
from ..schemas import DecideIn, RecoverIn
from ..prompts import system_prompt, DECIDE_PROMPT, RECOVER_PROMPT
from ..llm import ask_json
from ..safety import is_crisis, crisis_response

router = APIRouter(prefix="/api", tags=["decide"])


@router.post("/decide")
@limiter.limit(settings.rate_limit)
def decide(request: Request, body: DecideIn):
    # Check the plan AND the answers, because worrying words can be in either.
    all_text = body.plan + " " + " ".join(body.answers.values())
    if is_crisis(all_text, deep=True):
        return crisis_response(body.language)

    user_text = f"Plan: {body.plan}\nAnswers: {json.dumps(body.answers, ensure_ascii=False)}"
    data = ask_json(system_prompt(DECIDE_PROMPT, body.language), user_text)
    return {"crisis": False, **data}


@router.post("/recover")
@limiter.limit(settings.rate_limit)
def recover(request: Request, body: RecoverIn):
    if is_crisis(body.what_happened, deep=True):
        return crisis_response(body.language)

    data = ask_json(system_prompt(RECOVER_PROMPT, body.language), body.what_happened, max_tokens=800)
    return {"crisis": False, **data}
