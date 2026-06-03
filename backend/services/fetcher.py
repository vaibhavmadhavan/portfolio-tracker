from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.config import settings
from ..db.models import ExchangeRateCache, PriceCache
from . import coingecko_client, yfinance_client


async def get_price(ticker: str, asset_type: str, db: AsyncSession) -> dict:
    cached = await _get_cached_price(ticker, db)
    if cached:
        return {**cached, "stale": False}
    try:
        data = (
            coingecko_client.fetch_price(ticker)
            if asset_type == "CRYPTO"
            else yfinance_client.fetch_price(ticker)
        )
        await _upsert_price_cache(ticker, data, db)
        return {**data, "stale": False}
    except Exception:
        if cached:
            return {**cached, "stale": True}
        raise


async def get_usdinr(db: AsyncSession) -> float:
    row = await db.scalar(
        select(ExchangeRateCache).where(
            ExchangeRateCache.pair == "USDINR",
            ExchangeRateCache.fetched_at
            > datetime.now(timezone.utc) - timedelta(seconds=settings.fx_cache_ttl),
        )
    )
    if row:
        return float(row.rate)
    rate = yfinance_client.fetch_usdinr()
    await _upsert_fx_cache("USDINR", rate, db)
    return rate


async def _get_cached_price(ticker: str, db: AsyncSession) -> dict | None:
    row = await db.scalar(
        select(PriceCache).where(
            PriceCache.ticker == ticker,
            PriceCache.fetched_at
            > datetime.now(timezone.utc) - timedelta(seconds=settings.price_cache_ttl),
        )
    )
    if not row:
        return None
    return {
        "price": float(row.price),
        "currency": row.currency,
        "change_pct": float(row.change_pct) if row.change_pct is not None else None,
        "source": row.source,
        "fetched_at": row.fetched_at,
    }


async def _upsert_price_cache(ticker: str, data: dict, db: AsyncSession) -> None:
    stmt = (
        insert(PriceCache)
        .values(
            ticker=ticker,
            price=data["price"],
            currency=data["currency"],
            change_pct=data.get("change_pct"),
            fetched_at=data["fetched_at"],
            source=data["source"],
        )
        .on_conflict_do_update(
            index_elements=["ticker"],
            set_={
                "price": data["price"],
                "currency": data["currency"],
                "change_pct": data.get("change_pct"),
                "fetched_at": data["fetched_at"],
                "source": data["source"],
            },
        )
    )
    await db.execute(stmt)
    await db.commit()


async def _upsert_fx_cache(pair: str, rate: float, db: AsyncSession) -> None:
    now = datetime.now(timezone.utc)
    stmt = (
        insert(ExchangeRateCache)
        .values(pair=pair, rate=rate, fetched_at=now)
        .on_conflict_do_update(
            index_elements=["pair"],
            set_={"rate": rate, "fetched_at": now},
        )
    )
    await db.execute(stmt)
    await db.commit()
