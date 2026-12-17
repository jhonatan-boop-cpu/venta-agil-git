import httpx
from app.config import settings


def obtener_ventas() -> list[dict]:
    with httpx.Client(timeout=settings.http_timeout) as client:
        resp = client.get(f"{settings.ms1_url}/ventas")
        resp.raise_for_status()
        return resp.json()


def obtener_productos() -> list[dict]:
    with httpx.Client(timeout=settings.http_timeout) as client:
        resp = client.get(f"{settings.ms1_url}/productos")
        resp.raise_for_status()
        return resp.json()


def actualizar_estado_reporte(reporte_id: int, payload: dict) -> dict:
    with httpx.Client(timeout=settings.http_timeout) as client:
        resp = client.put(
            f"{settings.ms2_url}/reportes/{reporte_id}/estado",
            json=payload,
        )
        resp.raise_for_status()
        return resp.json()
