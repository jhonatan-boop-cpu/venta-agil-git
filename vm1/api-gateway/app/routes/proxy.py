import httpx
from fastapi import APIRouter, HTTPException, Request, Response

from app.config import settings

router = APIRouter(prefix="/api")


async def _reenviar(request: Request, target_base: str, path: str) -> Response:
    url = f"{target_base.rstrip('/')}/{path.lstrip('/')}"
    body = await request.body()
    headers = {
        k: v
        for k, v in request.headers.items()
        if k.lower() not in ("host", "content-length")
    }

    try:
        async with httpx.AsyncClient(timeout=settings.request_timeout) as client:
            upstream = await client.request(
                method=request.method,
                url=url,
                params=request.query_params,
                content=body if body else None,
                headers=headers,
            )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Servicio destino no disponible ({target_base}): {exc}",
        )

    return Response(
        content=upstream.content,
        status_code=upstream.status_code,
        media_type=upstream.headers.get("content-type"),
    )


@router.api_route("/productos", methods=["GET", "POST"])
@router.api_route("/productos/{subpath:path}", methods=["GET", "PUT", "DELETE"])
async def gateway_productos(request: Request, subpath: str = ""):
    path = f"productos/{subpath}".rstrip("/")
    return await _reenviar(request, settings.ms1_url, path)


@router.api_route("/clientes", methods=["GET", "POST"])
@router.api_route("/clientes/{subpath:path}", methods=["GET", "PUT", "DELETE"])
async def gateway_clientes(request: Request, subpath: str = ""):
    path = f"clientes/{subpath}".rstrip("/")
    return await _reenviar(request, settings.ms1_url, path)


@router.api_route("/ventas", methods=["GET", "POST"])
@router.api_route("/ventas/{subpath:path}", methods=["GET"])
async def gateway_ventas(request: Request, subpath: str = ""):
    path = f"ventas/{subpath}".rstrip("/")
    return await _reenviar(request, settings.ms1_url, path)


@router.api_route("/reportes", methods=["GET", "POST"])
@router.api_route("/reportes/{subpath:path}", methods=["GET"])
async def gateway_reportes(request: Request, subpath: str = ""):
    path = f"reportes/{subpath}".rstrip("/")
    return await _reenviar(request, settings.ms2_url, path)
