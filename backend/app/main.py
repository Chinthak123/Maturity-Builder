from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from .config import settings
from .db import init_db
from . import models  # noqa: F401  (importing registers the tables)
from .limiter import limiter
from .seed_loader import seed_lessons
from .routers import auth, rewrite, support, decide, lessons, help as help_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()          # runs once when the server starts
    seed_lessons(only_if_empty=True)
    yield


app = FastAPI(title="Maturity Builder API", lifespan=lifespan)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Allow the React app to call this API from the browser.
origins = [o.strip() for o in settings.allowed_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (auth.router, rewrite.router, support.router, decide.router, lessons.router, help_router.router):
    app.include_router(r)


@app.get("/health")
def health():
    return {"ok": True}
