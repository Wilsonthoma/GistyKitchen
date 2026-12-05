import re

STANDARD_SERVICE_SLUGS = (
    "weddings-receptions",
    "corporate-conferences",
    "graduations-family-gatherings",
    "private-parties-milestones",
    "tea-breaks-refreshments",
    "buffet-live-stations",
    "custom-dietary-menus",
    "onsite-crew-cleanup",
)

SLUG_TO_EVENT_TYPE = {
    "weddings-receptions": "wedding",
    "corporate-conferences": "corporate",
    "graduations-family-gatherings": "graduation",
    "private-parties-milestones": "birthday",
    "tea-breaks-refreshments": "corporate",
    "buffet-live-stations": "other",
    "custom-dietary-menus": "other",
    "onsite-crew-cleanup": "other",
}


def normalize_kenyan_phone(raw_phone: str) -> str:
    """Normalize Kenyan mobile numbers to 2547XXXXXXXX or 2541XXXXXXXX."""
    digits = re.sub(r"\D", "", raw_phone or "")
    if digits.startswith("254") and len(digits) == 12:
        return digits
    if digits.startswith("0") and len(digits) == 10:
        return "254" + digits[1:]
    if len(digits) == 9 and digits[0] in ("7", "1"):
        return "254" + digits
    raise ValueError(
        "Enter a valid Kenyan phone number (e.g., 0712345678 or 254712345678)."
    )


def map_service_slug_to_event_type(raw_value: str, fallback: str = "other") -> str:
    """Map standardized service slugs or legacy event types to Event.EventType values."""
    cleaned = (raw_value or "").strip().lower()
    if not cleaned:
        return fallback
    if cleaned in SLUG_TO_EVENT_TYPE:
        return SLUG_TO_EVENT_TYPE[cleaned]
    valid_types = {"wedding", "funeral", "birthday", "graduation", "corporate", "other"}
    if cleaned in valid_types:
        return cleaned
    return fallback