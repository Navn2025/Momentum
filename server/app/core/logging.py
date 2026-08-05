import logging
import sys

from app.core.config import get_settings


def configure_logging() -> None:
    """Configure root logging once at process startup."""
    settings = get_settings()

    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(
        logging.Formatter("%(asctime)s | %(levelname)-8s | %(name)s | %(message)s")
    )

    root = logging.getLogger()
    root.setLevel(settings.LOG_LEVEL)
    root.handlers = [handler]

    # Quiet noisy third-party loggers at INFO in dev.
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
