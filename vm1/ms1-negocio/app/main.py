from contextlib import asynccontextmanager
from fastapi import FastAPI

from app.database import Base, engine
from app import models  # noqa: F401
from app.routes import clientes, productos, ventas


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="MS1 - Gestión de Negocio (VentaÁgil)", lifespan=lifespan)

app.include_router(productos.router)
app.include_router(clientes.router)
app.include_router(ventas.router)


@app.get("/health", tags=["Salud"])
def health():
    return {"status": "ok", "service": "ms1-negocio"}
