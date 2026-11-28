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
    device_id: str = Field(min_length=1, max_length=100)
    status: Literal["done", "tried", "skipped"]
    reflection: str | None = Field(default=None, max_length=500)


class SignupIn(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=6, max_length=128)
    name: str = Field(default="", max_length=80)


class LoginIn(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)
