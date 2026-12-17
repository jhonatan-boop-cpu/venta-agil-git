from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field


class VentaCreate(BaseModel):
    cliente_id: int = Field(..., gt=0)
    producto_id: int = Field(..., gt=0)
    cantidad: int = Field(..., gt=0)


class VentaResponse(BaseModel):
    id: int
    cliente_id: int
    producto_id: int
    cliente_nombre: str | None = None
    producto_nombre: str | None = None
    producto_categoria: str | None = None
    cantidad: int
    precio_unitario: Decimal
    total: Decimal
    fecha: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
