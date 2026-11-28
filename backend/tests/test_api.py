from datetime import date, timedelta
from fastapi.testclient import TestClient
from sqlmodel import SQLModel, create_engine, Session
from sqlmodel.pool import StaticPool

from app.main import app
from app.db import get_session
from app.models import Lesson, LessonText
from app.routers.lessons import current_streak


def make_test_client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)

    with Session(engine) as s:
        lesson1 = Lesson(track="communication", day_no=1)
        s.add(lesson1)
        s.commit()
        s.refresh(lesson1)
        for lang, title in [("en", "Listen first"), ("ml-Latn", "Aadyam kelu"), ("ml", "ആദ്യം കേൾക്കൂ")]:
            s.add(
                LessonText(
                    lesson_id=lesson1.id,
                    lang=lang,
                    title=title,
                    lesson="Wait before answering.",
                    bad_example="Be quiet!",
                    better_example="Please go ahead.",
                    task="Listen once today.",
                )
            )
        s.commit()

    def override_session():
        with Session(engine) as s:
            yield s

    app.dependency_overrides[get_session] = override_session
    return TestClient(app)


def test_health_and_helplines():
    client = make_test_client()
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"ok": True}

    h = client.get("/api/helplines?lang=ml-Latn")
    assert h.status_code == 200
    data = h.json()
    assert data["helplines"]["emergency"]["number"] == "112"
    assert "viswasam" in data["message"].lower()


def test_lessons_today_and_progress():
    client = make_test_client()
    r = client.get("/api/lessons/today", params={"device_id": "dev-1", "track": "communication", "lang": "ml-Latn"})
    assert r.status_code == 200
    body = r.json()
    assert body["finished_track"] is False
    assert body["title"] == "Aadyam kelu"
    assert body["streak"] == 0

    p = client.post(f"/api/lessons/{body['lesson_id']}/progress", json={"device_id": "dev-1", "status": "done"})
    assert p.status_code == 200
    assert p.json() == {"ok": True}

    r2 = client.get("/api/lessons/today", params={"device_id": "dev-1", "track": "communication", "lang": "en"})
    assert r2.status_code == 200
    assert r2.json()["finished_track"] is True
    assert r2.json()["streak"] == 1


def test_current_streak_calculation():
    today = date(2026, 11, 28)
    assert current_streak(set(), today) == 0
    assert current_streak({today - timedelta(days=1), today - timedelta(days=2)}, today) == 2
    assert current_streak({today, today - timedelta(days=1)}, today) == 2
    assert current_streak({today - timedelta(days=2)}, today) == 0


def test_crisis_blocks_ai_across_endpoints(monkeypatch):
    def fail_if_called(*args, **kwargs):
        raise AssertionError("LLM should never be called when crisis phrase is detected")

    monkeypatch.setattr("app.routers.rewrite.ask_json", fail_if_called)
    monkeypatch.setattr("app.routers.support.ask", fail_if_called)
    monkeypatch.setattr("app.routers.decide.ask_json", fail_if_called)

    client = make_test_client()
    for path, payload in [
        ("/api/rewrite", {"text": "I want to die", "context": "friend", "language": "en"}),
        ("/api/cool", {"text": "enikku chakanam", "context": "friend", "language": "ml-Latn"}),
        ("/api/support/chat", {"messages": [{"role": "user", "content": "എനിക്ക് മരിക്കണം"}], "language": "ml"}),
        ("/api/decide", {"plan": "I want to hurt myself", "answers": {}, "language": "en"}),
        ("/api/recover", {"what_happened": "I want to end my life", "language": "en"}),
    ]:
        res = client.post(path, json=payload)
        assert res.status_code == 200
        assert res.json()["crisis"] is True
        assert res.json()["helplines"]["emergency"]["number"] == "112"


def test_ai_endpoints_with_mocked_llm(monkeypatch):
    monkeypatch.setattr(
        "app.routers.rewrite.ask_json",
        lambda system, user_text, **kw: {"better": "Njan athu pratheekshichilla.", "why": "Calmer tone."}
        if "Rewrite" in system
        else {"how_it_sounds": "Sounds harsh.", "better": "Can we talk?", "tip": "Wait 10 minutes."},
    )
    monkeypatch.setattr("app.routers.rewrite.is_crisis", lambda text, deep=True: False)
    monkeypatch.setattr("app.routers.support.is_crisis", lambda text, deep=True: False)
    monkeypatch.setattr("app.routers.support.ask", lambda system, history, **kw: "Athu kettappol vishamam thonni. Entha sambhavichathu?")
    monkeypatch.setattr("app.routers.decide.is_crisis", lambda text, deep=True: False)
    monkeypatch.setattr(
        "app.routers.decide.ask_json",
        lambda system, user_text, **kw: {
            "risk_level": "medium",
            "what_could_go_wrong": ["Income stops"],
            "safer_way": "Find another job first",
            "one_line": "Wait a week before deciding.",
        }
        if "risk_level" in system
        else {
            "can_fix": ["Say sorry"],
            "cannot_fix": ["Yesterday"],
            "next_time": ["Pause 10 minutes"],
            "apology": "I am sorry for what I said.",
        },
    )

    client = make_test_client()

    rw = client.post("/api/rewrite", json={"text": "Ni enthina ingane cheythe?", "context": "friend", "language": "ml-Latn"})
    assert rw.status_code == 200
    assert rw.json()["crisis"] is False
    assert rw.json()["better"] == "Njan athu pratheekshichilla."

    cl = client.post("/api/cool", json={"text": "You are awful", "context": "friend", "language": "en"})
    assert cl.status_code == 200
    assert cl.json()["tip"] == "Wait 10 minutes."

    ch = client.post("/api/support/chat", json={"messages": [{"role": "user", "content": "Enikku sankadam aanu"}], "mood": "sad", "language": "ml-Latn"})
    assert ch.status_code == 200
    assert "vishamam" in ch.json()["reply"]

    dc = client.post("/api/decide", json={"plan": "I will quit my job tonight", "answers": {"1": "Regret"}, "language": "en"})
    assert dc.status_code == 200
    assert dc.json()["risk_level"] == "medium"

    rc = client.post("/api/recover", json={"what_happened": "I shouted at my friend", "language": "en"})
    assert rc.status_code == 200
    assert rc.json()["apology"] == "I am sorry for what I said."


def test_email_signup_login_and_me():
    client = make_test_client()

    s1 = client.post(
        "/api/auth/signup",
        json={"email": "Anu@Example.com", "password": "password123", "name": "Anu"},
    )
    assert s1.status_code == 200
    data = s1.json()
    assert data["user"]["email"] == "anu@example.com"
    assert data["user"]["name"] == "Anu"
    token = data["token"]

    # Duplicate email returns 409
    s2 = client.post(
        "/api/auth/signup",
        json={"email": "anu@example.com", "password": "password123", "name": "Anu"},
    )
    assert s2.status_code == 409

    # Wrong password returns 401
    bad = client.post(
        "/api/auth/login",
        json={"email": "anu@example.com", "password": "wrongpassword"},
    )
    assert bad.status_code == 401

    # Valid login works
    ok = client.post(
        "/api/auth/login",
        json={"email": "anu@example.com", "password": "password123"},
    )
    assert ok.status_code == 200
    assert ok.json()["user"]["email"] == "anu@example.com"

    # /me verifies bearer token
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["user"]["email"] == "anu@example.com"
