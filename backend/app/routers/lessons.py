from datetime import date, timedelta
from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from ..db import get_session
from ..models import Lesson, LessonText, Progress
from ..schemas import ProgressIn

router = APIRouter(prefix="/api/lessons", tags=["lessons"])


def current_streak(days: set[date], today: date) -> int:
    """Count how many days in a row the user did something, ending today (or yesterday)."""
    d = today
    if d not in days:               # they haven't done today's task yet, so start from yesterday
        d -= timedelta(days=1)
    streak = 0
    while d in days:
        streak += 1
        d -= timedelta(days=1)
    return streak


@router.get("/today")
def today(device_id: str, track: str = "communication", lang: str = "en",
          session: Session = Depends(get_session)):
    # lessons this person already finished (done, tried, or skipped)
    done_ids = set(session.exec(
        select(Progress.lesson_id).where(Progress.device_id == device_id)
    ).all())

    days = set(session.exec(
        select(Progress.day).where(
            Progress.device_id == device_id,
            Progress.status.in_(["done", "tried"]),
        )
    ).all())
    streak = current_streak(days, date.today())

    # next lesson in the track that they haven't done yet
    lessons = session.exec(select(Lesson).where(Lesson.track == track).order_by(Lesson.day_no)).all()
    lesson = next((l for l in lessons if l.id not in done_ids), None)
    if lesson is None:
        return {"finished_track": True, "streak": streak, "total_in_track": len(lessons)}

    # get the text in the user's language, fall back to English
    texts = {t.lang: t for t in session.exec(select(LessonText).where(LessonText.lesson_id == lesson.id))}
    t = texts.get(lang) or texts.get("en")
    if t is None:
        return {"finished_track": True, "streak": streak, "total_in_track": len(lessons)}

    return {
        "finished_track": False,
        "lesson_id": lesson.id,
        "day_no": lesson.day_no,
        "total_in_track": len(lessons),
        "title": t.title,
        "lesson": t.lesson,
        "bad_example": t.bad_example,
        "better_example": t.better_example,
        "task": t.task,
        "streak": streak,
    }


@router.post("/{lesson_id}/progress")
def save_progress(lesson_id: int, body: ProgressIn, session: Session = Depends(get_session)):
    """Called when the user taps 'I did it', 'I tried' or 'Not today'. No shaming for skipping."""
    session.add(Progress(device_id=body.device_id, lesson_id=lesson_id,
                         status=body.status, reflection=body.reflection, day=date.today()))
    session.commit()
    return {"ok": True}
