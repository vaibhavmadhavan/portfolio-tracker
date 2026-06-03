from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.models import Holding, Transaction
from ..db.session import get_db
from ..services import coingecko_client, yfinance_client

router = APIRouter(prefix="/holdings", tags=["holdings"])


class HoldingCreate(BaseModel):
    ticker: str
    exchange: str
    asset_type: str
    quantity: Decimal
    price_per_unit: Decimal
    buy_currency: str
    transaction_date: date
    notes: str | None = None


@router.get("")
async def list_holdings(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Holding))
    return result.scalars().all()


@router.post("", status_code=201)
async def add_holding(body: HoldingCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.scalar(select(Holding).where(Holding.ticker == body.ticker))

    if existing:
        total_qty = existing.quantity + body.quantity
        existing.avg_buy_price = (
            existing.avg_buy_price * existing.quantity
            + body.price_per_unit * body.quantity
        ) / total_qty
        existing.quantity = total_qty
        holding = existing
    else:
        name = (
            coingecko_client.search_coin(body.ticker)[0]["name"]
            if body.asset_type == "CRYPTO"
            else yfinance_client.fetch_name(body.ticker)
        )
        holding = Holding(
            ticker=body.ticker,
            name=name,
            exchange=body.exchange,
            asset_type=body.asset_type,
            quantity=body.quantity,
            avg_buy_price=body.price_per_unit,
            buy_currency=body.buy_currency,
            notes=body.notes,
        )
        db.add(holding)
        await db.flush()

    db.add(
        Transaction(
            holding_id=holding.id,
            action="BUY",
            quantity=body.quantity,
            price_per_unit=body.price_per_unit,
            currency=body.buy_currency,
            transaction_date=body.transaction_date,
        )
    )
    await db.commit()
    await db.refresh(holding)
    return holding


@router.delete("/{holding_id}", status_code=204)
async def remove_holding(holding_id: int, db: AsyncSession = Depends(get_db)):
    holding = await db.get(Holding, holding_id)
    if not holding:
        raise HTTPException(status_code=404, detail="Holding not found")
    await db.delete(holding)
    await db.commit()
