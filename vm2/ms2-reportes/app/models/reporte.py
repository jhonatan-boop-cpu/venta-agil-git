from sqlalchemy import Column, DateTime, Integer, JSON, String, Text, func
from app.database import Base


class Reporte(Base):
    __tablename__ = "reportes"

    id = Column(Integer, primary_key=True, index=True)
    tipo_reporte = Column(String(60), nullable=False, index=True)
    parametros_json = Column(JSON, nullable=True)
    estado = Column(String(20), nullable=False, default="PENDIENTE", index=True)
    worker_id = Column(String(60), nullable=True)
    resultado_json = Column(JSON, nullable=True)
    error_mensaje = Column(Text, nullable=True)
    tiempo_ms = Column(Integer, nullable=True)
    creado_en = Column(DateTime(timezone=True), server_default=func.now())
    inicio_en = Column(DateTime(timezone=True), nullable=True)
    finalizado_en = Column(DateTime(timezone=True), nullable=True)
