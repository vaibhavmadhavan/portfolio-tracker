from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.auth import verify_token
from .core.config import settings
from .db.session import init_db
from .routers import holdings, portfolio, prices, search


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="Portfolio Tracker", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins.split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

_auth = [Depends(verify_token)]
app.include_router(holdings.router, dependencies=_auth)
app.include_router(prices.router, dependencies=_auth)
app.include_router(portfolio.router, dependencies=_auth)
app.include_router(search.router, dependencies=_auth)


@app.get("/health")
async def health():
    return {"status": "ok"}
