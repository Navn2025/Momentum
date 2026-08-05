from collections.abc import Generator
from contextlib import contextmanager

from sqlalchemy.orm import Session

from app.database.session import SessionLocal


@contextmanager
def job_session() -> Generator[Session, None, None]:
    """DB session for Celery tasks — workers run outside FastAPI's request
    cycle, so they can't use the `get_db` dependency and need their own
    commit/rollback unit of work, same shape as get_db's."""
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
