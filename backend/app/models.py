from datetime import date, datetime, timezone
from sqlmodel import SQLModel, Field


class User(SQLModel, table=True):
    """Optional email account for syncing and personalizing the experience."""
    id: int | None = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    name: str = Field(default="")
    password_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Lesson(SQLModel, table=True):
    """One lesson idea. The words live in LessonText (one row per language)."""
    id: int | None = Field(default=None, primary_key=True)
    track: str                 # communication | anger | emotions | work | relationships | self | actions
    day_no: int                # order inside the track


class LessonText(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    lesson_id: int = Field(foreign_key="lesson.id", index=True)
    lang: str                  # en | ml | ml-Latn
    title: str
    lesson: str
    bad_example: str
    better_example: str
    task: str


class Progress(SQLModel, table=True):
    """What a user did with a lesson. No login in the MVP: device_id is a random id saved in the browser."""
    id: int | None = Field(default=None, primary_key=True)
    device_id: str = Field(index=True)
    lesson_id: int
    status: str                # done | tried | skipped
    reflection: str | None = None
    day: date
