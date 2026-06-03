def compute_pnl(avg_buy_price: float, current_price: float, quantity: float) -> dict:
    cost = avg_buy_price * quantity
    value = current_price * quantity
    gain_loss = value - cost
    gain_loss_pct = (gain_loss / cost * 100) if cost else 0.0
    return {
        "cost": cost,
        "value": value,
        "gain_loss": gain_loss,
        "gain_loss_pct": gain_loss_pct,
    }


def compute_allocation(holdings_with_values: list[dict]) -> list[dict]:
    total = sum(h["value"] for h in holdings_with_values)
    return [
        {**h, "allocation_pct": (h["value"] / total * 100) if total else 0.0}
        for h in holdings_with_values
    ]


def compute_summary(holdings_with_pnl: list[dict]) -> dict:
    total_value = sum(h["value"] for h in holdings_with_pnl)
    total_cost = sum(h["cost"] for h in holdings_with_pnl)
    total_gain_loss = total_value - total_cost
    gain_loss_pct = (total_gain_loss / total_cost * 100) if total_cost else 0.0
    return {
        "total_value": total_value,
        "total_cost": total_cost,
        "total_gain_loss": total_gain_loss,
        "gain_loss_pct": gain_loss_pct,
    }


def compute_market_breakdown(holdings_with_pnl: list[dict]) -> list[dict]:
    markets: dict[str, dict] = {}
    for h in holdings_with_pnl:
        exchange = h["exchange"]
        if exchange not in markets:
            markets[exchange] = {"exchange": exchange, "cost": 0.0, "value": 0.0}
        markets[exchange]["cost"] += h["cost"]
        markets[exchange]["value"] += h["value"]

    breakdown = []
    for m in markets.values():
        gain_loss = m["value"] - m["cost"]
        gain_loss_pct = (gain_loss / m["cost"] * 100) if m["cost"] else 0.0
        breakdown.append({**m, "gain_loss": gain_loss, "gain_loss_pct": gain_loss_pct})

    return breakdown
