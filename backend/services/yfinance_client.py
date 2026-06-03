from datetime import datetime

import yfinance as yf

_PERIOD_MAP = {"1m": "1mo", "3m": "3mo", "6m": "6mo", "1y": "1y"}


def fetch_price(ticker: str) -> dict:
    info = yf.Ticker(ticker).fast_info
    return {
        "price": float(info.last_price),
        "currency": info.currency,
        "change_pct": None,
        "source": "yfinance",
        "fetched_at": datetime.utcnow(),
    }


def fetch_usdinr() -> float:
    return float(yf.Ticker("USDINR=X").fast_info.last_price)


def fetch_history(ticker: str, period: str) -> list[dict]:
    df = yf.Ticker(ticker).history(period=_PERIOD_MAP.get(period, "1mo"))
    return [
        {"date": str(row.Index.date()), "close": float(row.Close)}
        for row in df.itertuples()
    ]


def fetch_name(ticker: str) -> str:
    info = yf.Ticker(ticker).info
    return info.get("longName") or info.get("shortName") or ticker


def search_equity(query: str) -> list[dict]:
    info = yf.Ticker(query).info
    if not info.get("symbol"):
        return []
    return [{"ticker": info["symbol"], "name": info.get("longName") or info.get("shortName", query)}]
