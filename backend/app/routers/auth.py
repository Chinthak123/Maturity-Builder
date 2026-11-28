import re
from fastapi import APIRouter, Depends, Header, HTTPException
from sqlmodel import Session, select

from ..auth_utils import create_token, decode_token, hash_password, verify_password
from ..db import get_session
from ..models import User
from ..schemas import LoginIn, SignupIn

router = APIRouter(prefix="/api/auth", tags=["auth"])

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _normalize_email(email: str) -> str:
    cleaned = email.strip().lower()
    if not EMAIL_RE.match(cleaned):
        raise HTTPException(status_code=422, detail="invalid_email")
    return cleaned


def _user_out(user: User) -> dict:
    return {"id": user.id, "email": user.email, "name": user.name}


@router.post("/signup")
def signup(body: SignupIn, session: Session = Depends(get_session)):
    email = _normalize_email(body.email)
    existing = session.exec(select(User).where(User.email == email)).first()
    if existing is not None:
        raise HTTPException(status_code=409, detail="email_exists")

    user = User(
        email=email,
        name=body.name.strip(),
        password_hash=hash_password(body.password),
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    token = create_token(user.id, user.email)
    return {"token": token, "user": _user_out(user)}


@router.post("/login")
def login(body: LoginIn, session: Session = Depends(get_session)):
    email = _normalize_email(body.email)
    user = session.exec(select(User).where(User.email == email)).first()
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="invalid_credentials")

    token = create_token(user.id, user.email)
    return {"token": token, "user": _user_out(user)}


@router.get("/me")
def me(authorization: str | None = Header(default=None), session: Session = Depends(get_session)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="missing_token")
    token = authorization.removeprefix("Bearer ").strip()
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="invalid_token")

    user = session.get(User, payload["sub"])
    if user is None:
        raise HTTPException(status_code=401, detail="user_not_found")
    return {"user": _user_out(user)}
