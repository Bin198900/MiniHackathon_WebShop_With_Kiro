"""Tests for shipping fee rule."""
import pytest
from backend.app.rules import calc_shipping, calc_total, SHIPPING_THRESHOLD, SHIPPING_FEE


class TestCalcShipping:
    def test_below_threshold_pays_fee(self):
        assert calc_shipping(499_999) == SHIPPING_FEE

    def test_at_threshold_is_free(self):
        assert calc_shipping(500_000) == 0

    def test_above_threshold_is_free(self):
        assert calc_shipping(1_000_000) == 0

    def test_zero_subtotal_pays_fee(self):
        assert calc_shipping(0) == SHIPPING_FEE

    def test_one_below_threshold_pays_fee(self):
        assert calc_shipping(SHIPPING_THRESHOLD - 1) == SHIPPING_FEE

    def test_fee_value_is_30000(self):
        assert SHIPPING_FEE == 30_000

    def test_threshold_value_is_500000(self):
        assert SHIPPING_THRESHOLD == 500_000


class TestCalcTotal:
    def test_total_below_threshold(self):
        # 490_000 + 30_000 = 520_000
        assert calc_total(490_000) == 520_000

    def test_total_at_threshold(self):
        # 500_000 + 0 = 500_000
        assert calc_total(500_000) == 500_000

    def test_total_above_threshold(self):
        assert calc_total(1_000_000) == 1_000_000
