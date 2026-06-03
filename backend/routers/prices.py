from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.models import Holding
from ..db.session import get_db
from ..services import coingecko_client, fetcher, yfinance_client

router = APIRouter(prefix="/prices", tags=["prices"])


@router.get("/{ticker}")
async def get_price(ticker: str, db: AsyncSession = Depends(get_db)):
    holding = await db.scalar(select(Holding).where(Holding.ticker == ticker))
    asset_type = holding.asset_type if holding else "EQUITY"
    return await fetcher.get_price(ticker, asset_type, db)


@router.get("/{ticker}/history")
async def get_price_history(
    ticker: str,
    period: str = Query("1m", pattern="^(1m|3m|6m|1y)$"),
    db: AsyncSession = Depends(get_db),
):
    holding = await db.scalar(select(Holding).where(Holding.ticker == ticker))
    if holding and holding.asset_type == "CRYPTO":
        return coingecko_client.fetch_history(ticker, period)
    return yfinance_client.fetch_history(ticker, period)
