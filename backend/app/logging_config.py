import logging
import sys


def setup_logging(environment: str = "development") -> None:
    """
    Configure root logger.
    - development: human-readable format with DEBUG level
    - production:  structured single-line format with INFO level (Render-friendly)
    """
    level = logging.DEBUG if environment == "development" else logging.INFO

    fmt_dev = "%(levelname)-8s %(name)s:%(lineno)d — %(message)s"
    fmt_prod = "%(asctime)s %(levelname)s %(name)s %(message)s"

    formatter = logging.Formatter(
        fmt=fmt_dev if environment == "development" else fmt_prod,
        datefmt="%Y-%m-%dT%H:%M:%S",
    )

    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(formatter)

    root = logging.getLogger()
    root.setLevel(level)
    root.handlers.clear()
    root.addHandler(handler)

    # Silence noisy third-party loggers in production
    if environment == "production":
        logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
        logging.getLogger("httpx").setLevel(logging.WARNING)
