from fastapi import APIRouter, Query

from ..services import coingecko_client, yfinance_client

router = APIRouter(prefix="/search", tags=["search"])


@router.get("/equity")
async def search_equity(q: str = Query(..., min_length=1)):
    return yfinance_client.search_equity(q)


@router.get("/crypto")
async def search_crypto(q: str = Query(..., min_length=1)):
    return coingecko_client.search_coin(q)
