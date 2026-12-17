from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field


class ProductoBase(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=120)
    categoria: str = Field(..., min_length=2, max_length=80)
    precio: Decimal = Field(..., gt=0)
    stock: int = Field(..., ge=0)


class ProductoCreate(ProductoBase):
    pass


class ProductoUpdate(ProductoBase):
    pass


class ProductoResponse(ProductoBase):
    id: int
    creado_en: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
