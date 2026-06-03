from ..core.config import settings


def normalize(amount: float, from_currency: str, usdinr_rate: float) -> float:
    """Convert amount to BASE_CURRENCY."""
    base = settings.base_currency
    if from_currency == base:
        return amount
    if base == "INR" and from_currency == "USD":
        return amount * usdinr_rate
    if base == "USD" and from_currency == "INR":
        return amount / usdinr_rate
    return amount
