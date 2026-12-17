from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.cliente import Cliente
from app.models.producto import Producto
from app.models.venta import Venta
from app.schemas.venta import VentaCreate, VentaResponse

router = APIRouter(prefix="/ventas", tags=["Ventas"])


def _serializar_venta(v: Venta) -> VentaResponse:
    return VentaResponse(
        id=v.id,
        cliente_id=v.cliente_id,
        producto_id=v.producto_id,
        cliente_nombre=v.cliente.nombre if v.cliente else None,
        producto_nombre=v.producto.nombre if v.producto else None,
        producto_categoria=v.producto.categoria if v.producto else None,
        cantidad=v.cantidad,
        precio_unitario=v.precio_unitario,
        total=v.total,
        fecha=v.fecha,
    )


@router.get("", response_model=list[VentaResponse])
def listar_ventas(db: Session = Depends(get_db)):
    ventas = (
        db.query(Venta)
        .options(joinedload(Venta.cliente), joinedload(Venta.producto))
        .order_by(Venta.id.desc())
        .all()
    )
    return [_serializar_venta(v) for v in ventas]


@router.post("", response_model=VentaResponse, status_code=status.HTTP_201_CREATED)
def registrar_venta(data: VentaCreate, db: Session = Depends(get_db)):
    cliente = db.query(Cliente).filter(Cliente.id == data.cliente_id).first()
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")

    producto = db.query(Producto).filter(Producto.id == data.producto_id).first()
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")

    if producto.stock < data.cantidad:
        raise HTTPException(
            status_code=400,
            detail=f"Stock insuficiente. Disponible: {producto.stock}",
        )

    precio_unitario = Decimal(str(producto.precio))
    total = precio_unitario * data.cantidad

    producto.stock -= data.cantidad
    venta = Venta(
        cliente_id=cliente.id,
        producto_id=producto.id,
        cantidad=data.cantidad,
        precio_unitario=precio_unitario,
        total=total,
    )
    db.add(venta)
    db.commit()
    db.refresh(venta)
    venta.cliente = cliente
    venta.producto = producto
    return _serializar_venta(venta)
