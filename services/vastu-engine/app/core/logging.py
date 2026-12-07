import logging
import sys


def setup_logging(level: str) -> None:
    logging.basicConfig(
        level=level.upper(),
        stream=sys.stdout,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
    )
    # ezdxf is chatty about minor DXF structure issues.
    logging.getLogger("ezdxf").setLevel(logging.WARNING)
