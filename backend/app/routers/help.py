from fastapi import APIRouter
from ..safety import HELPLINES, CRISIS_MESSAGES

router = APIRouter(prefix="/api", tags=["help"])


@router.get("/helplines")
def helplines(lang: str = "en"):
    """The Help tab uses this. The same data is used by the SafetyScreen."""
    return {"message": CRISIS_MESSAGES.get(lang, CRISIS_MESSAGES["en"]), "helplines": HELPLINES}
