"""
Text-label vocabulary: maps what architects write on plans (English, common
abbreviations, Hindi) to our room/fixture types. Extend these lists as real
sample plans come in — no other code needs to change.
"""

import re

from app.schemas.plan_model import FixtureType, RoomType

# Order inside each list does not matter; the earliest match *in the text* wins,
# and longer phrases are tried before shorter ones.
ROOM_KEYWORDS: dict[RoomType, list[str]] = {
    RoomType.MASTER_BEDROOM: [
        "master bed room",
        "master bedroom",
        "master bed",
        "m. bed",
        "m.bed",
        "mbr",
        "m bed",
    ],
    RoomType.CHILDREN_BEDROOM: [
        "children bed",
        "child bed",
        "kids bed",
        "kids room",
        "children room",
    ],
    RoomType.GUEST_ROOM: ["guest room", "guest bed", "guest"],
    RoomType.BEDROOM: ["bed room", "bedroom", "bed", "b.r.", "br"],
    RoomType.KITCHEN: ["kitchen", "kitch", "kit.", "rasoi", "रसोई"],
    RoomType.DINING: ["dining", "dinning"],
    RoomType.LIVING_ROOM: [
        "living",
        "drawing room",
        "drawing",
        "lounge",
        "hall",
        "family room",
        "बैठक",
    ],
    RoomType.POOJA_ROOM: ["pooja", "puja", "mandir", "prayer", "temple", "पूजा"],
    RoomType.TOILET: ["toilet", "w.c.", "wc", "w/c", "powder room", "latrine", "शौचालय"],
    RoomType.BATHROOM: ["bath room", "bathroom", "bath", "स्नानघर"],
    RoomType.STUDY: ["study", "library", "home office"],
    RoomType.STORE_ROOM: ["store room", "store", "storage", "godown"],
    RoomType.STAIRCASE: ["staircase", "stair case", "stairs", "stair"],
    RoomType.BALCONY: ["balcony", "sit out", "sitout", "verandah", "veranda", "terrace"],
    RoomType.GARAGE: ["garage", "car parking", "parking", "car porch", "porch"],
    RoomType.UTILITY: ["utility", "wash area", "washing", "laundry"],
    RoomType.OPEN_AREA: [
        "courtyard",
        "court yard",
        "lawn",
        "garden",
        "open space",
        "open area",
        "aangan",
    ],
    RoomType.OWNER_CABIN: ["owner cabin", "md cabin", "director cabin", "cabin"],
    RoomType.CASH_ROOM: ["cash room", "cash counter", "accounts", "cash"],
    RoomType.RECEPTION: ["reception", "lobby", "waiting"],
    RoomType.PANTRY: ["pantry"],
    RoomType.SERVER_ROOM: ["server room", "server", "it room"],
    RoomType.MACHINERY: ["machine", "machinery", "production", "workshop"],
    RoomType.BOILER: ["boiler", "furnace"],
    RoomType.RAW_MATERIAL: ["raw material", "raw mat"],
    RoomType.FINISHED_GOODS: ["finished goods", "finished good", "dispatch"],
    RoomType.LABOUR_QUARTERS: [
        "labour quarter",
        "labor quarter",
        "labour",
        "servant",
        "staff quarter",
    ],
    RoomType.LOADING: ["loading", "unloading"],
    RoomType.ETP: ["etp", "effluent"],
}

FIXTURE_KEYWORDS: dict[FixtureType, list[str]] = {
    FixtureType.UNDERGROUND_WATER_TANK: [
        "underground tank",
        "underground water",
        "u.g. tank",
        "ug tank",
        "ugt",
        "u.g.t",
        "sump",
    ],
    FixtureType.OVERHEAD_WATER_TANK: [
        "overhead tank",
        "overhead water",
        "o.h. tank",
        "oh tank",
        "oht",
        "o.h.t",
    ],
    FixtureType.BOREWELL: ["bore well", "borewell", "bore", "tube well", "tubewell"],
    FixtureType.SEPTIC_TANK: ["septic tank", "septic", "soak pit", "soakpit"],
    FixtureType.GENERATOR: ["generator", "d.g. set", "dg set", "genset"],
    FixtureType.ELECTRICAL_METER: [
        "electric meter",
        "meter board",
        "meter room",
        "e.b. meter",
        "meter",
    ],
}

ENTRANCE_KEYWORDS = ["main entrance", "main entry", "main door", "main gate", "entrance", "entry"]
ROAD_KEYWORDS = ["road", "street", "lane", "marg", "सड़क"]
NORTH_TEXTS = {"n", "north", "उत्तर", "n."}

# Lines with only dimensions/areas, e.g. 12'0" x 10'6", 3600 X 3000, 120 sq.ft
_DIMENSION_ONLY = re.compile(
    r"^[\d\s'\"x×.,:\-/()]*(sq\.?\s*(ft|m)|sft|sqm|mm|m)?\.?$", re.IGNORECASE
)


def clean_text(raw: str) -> str:
    """Lower-cased label with dimension lines removed and whitespace collapsed."""
    lines = [ln.strip() for ln in raw.replace("\\P", "\n").splitlines()]
    kept = [ln for ln in lines if ln and not _DIMENSION_ONLY.match(ln)]
    return re.sub(r"\s+", " ", " ".join(kept)).strip().lower()


def _find(text: str, word: str) -> int:
    """Position of `word` in `text`, or -1. Short ASCII abbreviations must be whole words."""
    if word.isascii() and len(word) <= 4:
        m = re.search(rf"(?<![a-z]){re.escape(word)}(?![a-z])", text)
        return m.start() if m else -1
    return text.find(word)


def _first_match[T](text: str, keywords: dict[T, list[str]]) -> T | None:
    """The type whose keyword appears earliest in the text (longest keyword on ties)."""
    best: tuple[int, int, T] | None = None
    for kind, words in keywords.items():
        for w in words:
            pos = _find(text, w)
            if pos >= 0 and (best is None or (pos, -len(w)) < (best[0], best[1])):
                best = (pos, -len(w), kind)
    return best[2] if best else None


def classify_room(text: str) -> RoomType | None:
    return _first_match(text, ROOM_KEYWORDS)


def classify_fixture(text: str) -> FixtureType | None:
    return _first_match(text, FIXTURE_KEYWORDS)


def is_entrance(text: str) -> bool:
    return any(k in text for k in ENTRANCE_KEYWORDS)


def is_road(text: str) -> bool:
    return any(re.search(rf"(?<![a-z]){re.escape(k)}(?![a-z])", text) for k in ROAD_KEYWORDS)


def is_north_marker(text: str) -> bool:
    return text.strip() in NORTH_TEXTS


# Layers whose geometry must never form rooms (furniture, annotation, ...).
IGNORED_LAYER_PATTERN = re.compile(
    r"furn|furniture|sanitary|fixture|door|window|dim|text|anno|hatch|grid|axis|title|border|"
    r"frame|plant|tree|landscape|elec|plumb|hvac|defpoints|vp|viewport|north|symbol",
    re.IGNORECASE,
)
PLOT_LAYER_PATTERN = re.compile(r"plot|boundary|site|property|compound|outline", re.IGNORECASE)
ROOM_LAYER_PATTERN = re.compile(r"room|area|space|zone", re.IGNORECASE)
NORTH_BLOCK_PATTERN = re.compile(r"north|n[\s_-]?arrow|compass", re.IGNORECASE)
ENTRANCE_BLOCK_PATTERN = re.compile(r"main[\s_-]?door|entrance|main[\s_-]?gate", re.IGNORECASE)
