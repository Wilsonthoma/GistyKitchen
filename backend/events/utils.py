import re


def normalize_kenyan_phone(raw_phone: str) -> str:
    """Normalize Kenyan mobile numbers to 2547XXXXXXXX or 2541XXXXXXXX."""
    digits = re.sub(r"\D", "", raw_phone or "")
    if digits.startswith("254") and len(digits) == 12:
        return digits
    if digits.startswith("0") and len(digits) == 10:
        return "254" + digits[1:]
    if len(digits) == 9 and digits[0] in ("7", "1"):
        return "254" + digits
    raise ValueError("Enter a valid Kenyan phone number (e.g., 0712345678 or 254712345678).")