from datetime import datetime

import httpx

_BASE = "https://api.coingecko.com/api/v3"
_PERIOD_DAYS = {"1m": 30, "3m": 90, "6m": 180, "1y": 365}


def _get(path: str, params: dict | None = None) -> dict:
    response = httpx.get(f"{_BASE}{path}", params=params, timeout=10)
    response.raise_for_status()
    return response.json()


def fetch_price(coin_id: str) -> dict:
    data = _get("/simple/price", {
        "ids": coin_id,
        "vs_currencies": "usd",
        "include_24hr_change": "true",
    })
    coin = data[coin_id]
    return {
        "price": coin["usd"],
        "currency": "USD",
        "change_pct": coin.get("usd_24h_change"),
        "source": "coingecko",
        "fetched_at": datetime.utcnow(),
    }


def fetch_history(coin_id: str, period: str) -> list[dict]:
    days = _PERIOD_DAYS.get(period, 30)
    data = _get(f"/coins/{coin_id}/market_chart", {"vs_currency": "usd", "days": days})
    return [
        {
            "date": datetime.utcfromtimestamp(ts / 1000).strftime("%Y-%m-%d"),
            "close": price,
        }
        for ts, price in data["prices"]
    ]


def search_coin(query: str) -> list[dict]:
    data = _get("/search", {"query": query})
    return [
        {"id": c["id"], "name": c["name"], "symbol": c["symbol"]}
        for c in data.get("coins", [])[:10]
    ]
