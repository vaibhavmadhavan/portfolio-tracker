from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.config import settings
from ..db.models import Holding
from ..db.session import get_db
from ..services import calculator, currency, fetcher

router = APIRouter(prefix="/portfolio", tags=["portfolio"])


@router.get("/summary")
async def portfolio_summary(db: AsyncSession = Depends(get_db)):
    holdings = (await db.execute(select(Holding))).scalars().all()
    if not holdings:
        return {
            "total_value": 0,
            "total_cost": 0,
            "total_gain_loss": 0,
            "gain_loss_pct": 0,
            "currency": settings.base_currency,
            "holdings": [],
            "markets": [],
        }

    usdinr = await fetcher.get_usdinr(db)

    enriched = []
    for h in holdings:
        price_data = await fetcher.get_price(h.ticker, h.asset_type, db)
        current_price = currency.normalize(price_data["price"], price_data["currency"], usdinr)
        avg_price = currency.normalize(float(h.avg_buy_price), h.buy_currency, usdinr)
        pnl = calculator.compute_pnl(avg_price, current_price, float(h.quantity))
        enriched.append({
            "id": h.id,
            "ticker": h.ticker,
            "name": h.name,
            "exchange": h.exchange,
            "asset_type": h.asset_type,
            "quantity": float(h.quantity),
            "avg_buy_price": avg_price,
            "current_price": current_price,
            "stale": price_data.get("stale", False),
            **pnl,
        })

    with_allocation = calculator.compute_allocation(enriched)
    summary = calculator.compute_summary(enriched)
    markets = calculator.compute_market_breakdown(enriched)

    return {
        **summary,
        "currency": settings.base_currency,
        "holdings": with_allocation,
        "markets": markets,
    }
