# Run once: python seed.py
# Reads lessons_seed.json and fills the Lesson + LessonText tables.
from app.seed_loader import seed_lessons

if __name__ == "__main__":
    added = seed_lessons(only_if_empty=False)
    print(f"Seeded ({added} new lessons added).")
