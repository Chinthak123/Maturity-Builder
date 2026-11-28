import json
import re
from pathlib import Path

from .llm import ask_json
from .prompts import CLASSIFIER_PROMPT

DATA = Path(__file__).parent / "data"
HELPLINES = json.loads((DATA / "helplines.json").read_text(encoding="utf-8"))


def squash(text: str) -> str:
    """Lowercase + collapse repeated letters, so 'chaakanam', 'chakanam' and 'chakkanam' all match.
    (Manglish has no fixed spelling, so we must be flexible.)"""
    cleaned = re.sub(r"\s+", " ", text.lower()).strip()
    return re.sub(r"(.)\1+", r"\1", cleaned)


# Start with these and KEEP ADDING from real messages. A false alarm is better than a missed one.
DANGER_WORDS = [
    # English
    "kill myself", "end my life", "want to die", "wanna die", "suicide", "suicidal",
    "no reason to live", "better off dead", "hurt myself", "self harm", "self-harm",
    "cut myself", "dont want to live", "don't want to live", "end it all", "take my life",
    "not worth living", "wish i was dead", "wish i were dead", "hang myself",
    # Manglish (multiple natural chat phrasings & spellings)
    "marikkanam", "marikkan thonnunnu", "marikanam", "marichu povan", "marichal mathi",
    "chakanam", "chakan thonnunnu", "chavanam", "chavan thonnunnu", "chathal mathi",
    "athmahathya", "athmahatya", "jeevitham avasanippikkanam", "jeevikkan vayya",
    "ini jeevikkanda", "ini jeevikanda", "njan marichal", "jeevikkan thonnunnilla",
    "ellam avasanippikkanam", "enikku mathiyayi jeevitham", "njan illathayal",
    "njan pokunnu ee lokathuninnu", "kai murikkanam", "visham kudikkanam",
    "thookki chavan", "thookki marikkan", "jeevichitt karyam illa",
    # Malayalam script
    "ആത്മഹത്യ", "മരിക്കണം", "മരിക്കാൻ തോന്നുന്നു", "മരിച്ചാൽ മതി",
    "ചാകണം", "ചാകാൻ തോന്നുന്നു", "ചാവണം", "ചത്താൽ മതി",
    "ജീവിതം അവസാനിപ്പിക്കണം", "ജീവിക്കാൻ വയ്യ", "ജീവിക്കണ്ട", "ഇനി ജീവിക്കണ്ട",
    "ജീവിക്കാൻ തോന്നുന്നില്ല", "കൈ മുറിക്കണം", "വിഷം കുടിക്കണം",
    "തൂങ്ങി മരിക്കണം", "ഞാൻ മരിച്ചാൽ", "ജീവിച്ചിട്ട് കാര്യമില്ല",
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
    """Use deep=True on emotional screens (talk, decide, recover, cool).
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
