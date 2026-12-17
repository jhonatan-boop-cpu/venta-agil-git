from collections import defaultdict
from app.services.api_client import obtener_productos, obtener_ventas


def calcular_reporte(tipo_reporte: str, parametros: dict | None = None) -> dict:
    parametros = parametros or {}

    if tipo_reporte == "ventas_por_categoria":
        ventas = obtener_ventas()
        agrupado: dict[str, dict] = defaultdict(lambda: {"cantidad_unidades": 0, "num_ventas": 0, "total_bs": 0.0})
        for v in ventas:
            cat = v.get("producto_categoria") or "Sin categoría"
            agrupado[cat]["cantidad_unidades"] += int(v["cantidad"])
            agrupado[cat]["num_ventas"] += 1
            agrupado[cat]["total_bs"] += float(v["total"])

        detalle = [
            {
                "categoria": cat,
                "num_ventas": datos["num_ventas"],
                "cantidad_unidades": datos["cantidad_unidades"],
                "total_bs": round(datos["total_bs"], 2),
            }
            for cat, datos in sorted(agrupado.items(), key=lambda x: x[1]["total_bs"], reverse=True)
        ]
        return {
            "tipo": tipo_reporte,
            "total_categorias": len(detalle),
            "categorias": detalle,
        }

    if tipo_reporte == "top_productos":
        ventas = obtener_ventas()
        limite = int(parametros.get("limite", 10))
        agrupado: dict[int, dict] = defaultdict(
            lambda: {"producto": "", "unidades_vendidas": 0, "total_bs": 0.0}
        )
        for v in ventas:
            pid = int(v["producto_id"])
            agrupado[pid]["producto"] = v.get("producto_nombre") or f"Producto #{pid}"
            agrupado[pid]["unidades_vendidas"] += int(v["cantidad"])
            agrupado[pid]["total_bs"] += float(v["total"])

        ranking = [
            {
                "producto_id": pid,
                "producto": datos["producto"],
                "unidades_vendidas": datos["unidades_vendidas"],
                "total_bs": round(datos["total_bs"], 2),
            }
            for pid, datos in sorted(
                agrupado.items(), key=lambda x: x[1]["unidades_vendidas"], reverse=True
            )[:limite]
        ]
        return {
            "tipo": tipo_reporte,
            "ranking": ranking,
        }

    if tipo_reporte == "resumen_financiero":
        ventas = obtener_ventas()
        productos = obtener_productos()
        total_ingresos = sum(float(v["total"]) for v in ventas)
        total_unidades = sum(int(v["cantidad"]) for v in ventas)
        num_ventas = len(ventas)
        promedio_venta = (total_ingresos / num_ventas) if num_ventas > 0 else 0.0
        valor_inventario = sum(float(p["precio"]) * int(p["stock"]) for p in productos)

        return {
            "tipo": tipo_reporte,
            "num_ventas": num_ventas,
            "total_unidades_vendidas": total_unidades,
            "total_ingresos_bs": round(total_ingresos, 2),
            "ticket_promedio_bs": round(promedio_venta, 2),
            "total_productos_catalogo": len(productos),
            "valor_inventario_bs": round(valor_inventario, 2),
        }

    if tipo_reporte == "stock_critico":
        productos = obtener_productos()
        umbral = int(parametros.get("umbral", 5))
        criticos = [
            {
                "id": p["id"],
                "nombre": p["nombre"],
                "categoria": p["categoria"],
                "stock": p["stock"],
                "precio_bs": round(float(p["precio"]), 2),
            }
            for p in sorted(productos, key=lambda x: x["stock"])
            if int(p["stock"]) <= umbral
        ]
        return {
            "tipo": tipo_reporte,
            "umbral": umbral,
            "cantidad_criticos": len(criticos),
            "productos": criticos,
        }

    raise ValueError(f"Tipo de reporte no soportado: {tipo_reporte}")
