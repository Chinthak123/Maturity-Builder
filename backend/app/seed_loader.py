import json
from pathlib import Path
from sqlmodel import Session, select

from .db import engine, init_db
from .models import Lesson, LessonText

SEED_PATH = Path(__file__).parent / "data" / "lessons_seed.json"


def seed_lessons(only_if_empty: bool = False) -> int:
    """Load lessons from lessons_seed.json into the database. Returns count added."""
    init_db()
    items = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    added = 0

    with Session(engine) as session:
        if only_if_empty and session.exec(select(Lesson.id)).first() is not None:
            return 0

        for item in items:
            exists = session.exec(
                select(Lesson).where(
                    Lesson.track == item["track"],
                    Lesson.day_no == item["day_no"],
                )
            ).first()
            if exists:
                continue
            lesson = Lesson(track=item["track"], day_no=item["day_no"])
            session.add(lesson)
            session.commit()
            session.refresh(lesson)
            for lang, text_data in item["texts"].items():
                session.add(LessonText(lesson_id=lesson.id, lang=lang, **text_data))
            added += 1
        session.commit()
    return added
