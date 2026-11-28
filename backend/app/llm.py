import json
from groq import Groq
from .config import settings

_client: Groq | None = None


def get_client() -> Groq:
    """Lazily initialize the Groq client so non-AI routes and tests don't fail without a key."""
    global _client
    if _client is None:
        if not settings.groq_api_key or settings.groq_api_key == "your_key_here":
            raise RuntimeError("GROQ_API_KEY is not configured in backend/.env")
        _client = Groq(api_key=settings.groq_api_key)
    return _client


def ask(system: str, messages: list[dict], temperature: float = 0.6, max_tokens: int = 500) -> str:
    """Normal chat reply. `messages` looks like [{"role": "user", "content": "..."}]."""
    resp = get_client().chat.completions.create(
        model=settings.groq_model,
        messages=[{"role": "system", "content": system}, *messages],
        temperature=temperature,
        max_tokens=max_tokens,
    )
    return (resp.choices[0].message.content or "").strip()


def ask_json(system: str, user_text: str, max_tokens: int = 1000) -> dict:
    """Reply that must be JSON. Groq's JSON mode needs the word 'JSON' inside the prompt."""
    resp = get_client().chat.completions.create(
        model=settings.groq_model,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user_text},
        ],
        temperature=0.4,
        max_tokens=max_tokens,
        response_format={"type": "json_object"},
    )
    return json.loads(resp.choices[0].message.content or "{}")
