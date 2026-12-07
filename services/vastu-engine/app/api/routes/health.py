import ezdxf
import shapely
from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "parsers": {
            "dxf": True,
            "dwg": False,
            "pdf": True,
            "image": False,
            "photoRectify": True,
            "aiSuggestions": True,
        },
        "versions": {"ezdxf": ezdxf.__version__, "shapely": shapely.__version__},
    }
