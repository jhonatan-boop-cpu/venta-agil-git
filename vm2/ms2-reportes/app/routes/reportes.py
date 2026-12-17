from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.reporte import Reporte
from app.schemas.reporte import ReporteCreate, ReporteEstadoUpdate, ReporteResponse
from app.services.rabbitmq_publisher import publicar_tarea_reporte

router = APIRouter(prefix="/reportes", tags=["Reportes"])


@router.get("", response_model=list[ReporteResponse])
def listar_reportes(db: Session = Depends(get_db)):
    return db.query(Reporte).order_by(Reporte.id.desc()).all()


@router.get("/{reporte_id}", response_model=ReporteResponse)
def obtener_reporte(reporte_id: int, db: Session = Depends(get_db)):
    reporte = db.query(Reporte).filter(Reporte.id == reporte_id).first()
    if not reporte:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")
    return reporte


@router.post("", response_model=ReporteResponse, status_code=status.HTTP_202_ACCEPTED)
def solicitar_reporte(data: ReporteCreate, db: Session = Depends(get_db)):
    reporte = Reporte(
        tipo_reporte=data.tipo_reporte,
        parametros_json=data.parametros or {},
        estado="PENDIENTE",
    )
    db.add(reporte)
    db.commit()
    db.refresh(reporte)

    try:
        publicar_tarea_reporte(
            {
                "reporte_id": reporte.id,
                "tipo_reporte": reporte.tipo_reporte,
                "parametros": reporte.parametros_json,
            }
        )
    except Exception as exc:
        reporte.estado = "ERROR"
        reporte.error_mensaje = f"No se pudo publicar en RabbitMQ: {exc}"
        db.commit()
        db.refresh(reporte)
        raise HTTPException(
            status_code=503,
            detail="El servicio de mensajería RabbitMQ no está disponible",
        )

    return reporte


@router.put("/{reporte_id}/estado", response_model=ReporteResponse)
def actualizar_estado_reporte(
    reporte_id: int,
    data: ReporteEstadoUpdate,
    db: Session = Depends(get_db),
):
    reporte = db.query(Reporte).filter(Reporte.id == reporte_id).first()
    if not reporte:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")

    for campo, valor in data.model_dump(exclude_unset=True).items():
        setattr(reporte, campo, valor)

    db.commit()
    db.refresh(reporte)
    return reporte
