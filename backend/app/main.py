"""FastAPI application entry point."""
import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .db import init_db
from .routes.products import router as products_router
from .routes.orders import router as orders_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not os.environ.get("TESTING"):
        init_db()
    yield


app = FastAPI(title="Take Ownership API", lifespan=lifespan)

# CORS for Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve seed/images/ at /images/<filename>
IMAGES_DIR = Path(__file__).parent.parent.parent / "seed" / "images"
app.mount("/images", StaticFiles(directory=str(IMAGES_DIR)), name="images")

app.include_router(products_router)
app.include_router(orders_router)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}
