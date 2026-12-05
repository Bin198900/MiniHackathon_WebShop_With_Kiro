"""Business rules: shipping fee and stock validation.

These are the single source of truth — pytest tests import from here directly.
"""

SHIPPING_THRESHOLD = 500_000  # VND — free shipping at or above this subtotal
SHIPPING_FEE = 30_000         # VND — flat fee below the threshold


def calc_shipping(subtotal: int) -> int:
    """Return shipping fee for a given subtotal (integer VND)."""
    return 0 if subtotal >= SHIPPING_THRESHOLD else SHIPPING_FEE


def calc_total(subtotal: int) -> int:
    """Return order total (subtotal + shipping)."""
    return subtotal + calc_shipping(subtotal)
