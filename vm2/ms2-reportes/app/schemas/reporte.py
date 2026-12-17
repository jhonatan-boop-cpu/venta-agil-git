from datetime import datetime
from typing import Any, Literal
from pydantic import BaseModel, ConfigDict

TipoReporte = Literal[
    "ventas_por_categoria",
    "top_productos",
    "resumen_financiero",
    "stock_critico",
]

EstadoReporte = Literal["PENDIENTE", "PROCESANDO", "FINALIZADO", "ERROR"]


class ReporteCreate(BaseModel):
    tipo_reporte: TipoReporte
    parametros: dict[str, Any] = {}


class ReporteEstadoUpdate(BaseModel):
    estado: EstadoReporte
    worker_id: str | None = None
    resultado_json: dict[str, Any] | list[Any] | None = None
    error_mensaje: str | None = None
    tiempo_ms: int | None = None
    inicio_en: datetime | None = None
    finalizado_en: datetime | None = None


class ReporteResponse(BaseModel):
    id: int
    tipo_reporte: str
    parametros_json: dict[str, Any] | None = None
    estado: str
    worker_id: str | None = None
    resultado_json: dict[str, Any] | list[Any] | None = None
    error_mensaje: str | None = None
    tiempo_ms: int | None = None
    creado_en: datetime | None = None
    inicio_en: datetime | None = None
    finalizado_en: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
