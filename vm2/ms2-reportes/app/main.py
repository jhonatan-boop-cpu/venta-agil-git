from contextlib import asynccontextmanager
from fastapi import FastAPI

from app.database import Base, engine
from app import models  # noqa: F401
from app.routes import reportes


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="MS2 - Reportes Asíncronos (VentaÁgil)", lifespan=lifespan)

app.include_router(reportes.router)


@app.get("/health", tags=["Salud"])
def health():
    return {"status": "ok", "service": "ms2-reportes"}
