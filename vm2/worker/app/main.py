from datetime import datetime, timezone
import json
import logging
import time
import pika

from app.config import settings
from app.processors.report_calculator import calcular_reporte
from app.services.api_client import actualizar_estado_reporte

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger("worker")


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def procesar_mensaje(ch, method, properties, body: bytes) -> None:
    reporte_id = None
    inicio_perf = time.perf_counter()
    inicio_iso = _utc_now_iso()

    try:
        mensaje = json.loads(body.decode("utf-8"))
        reporte_id = int(mensaje["reporte_id"])
        tipo_reporte = mensaje["tipo_reporte"]
        parametros = mensaje.get("parametros") or {}

        logger.info(
            "[%s] Iniciando tarea reporte_id=%s tipo=%s",
            settings.worker_name,
            reporte_id,
            tipo_reporte,
        )

        # 1. Marcar como PROCESANDO bajo responsabilidad de MS2
        actualizar_estado_reporte(
            reporte_id,
            {
                "estado": "PROCESANDO",
                "worker_id": settings.worker_name,
                "inicio_en": inicio_iso,
            },
        )

        # 2. Pausa configurable para visualizar concurrencia en vivo
        if settings.processing_delay_seconds > 0:
            time.sleep(settings.processing_delay_seconds)

        # 3. Calcular estadísticas reales consultando MS1 vía HTTP REST
        resultado = calcular_reporte(tipo_reporte, parametros)
        fin_iso = _utc_now_iso()
        tiempo_ms = int((time.perf_counter() - inicio_perf) * 1000)

        # 4. Guardar resultado y marcar FINALIZADO en MS2
        actualizar_estado_reporte(
            reporte_id,
            {
                "estado": "FINALIZADO",
                "worker_id": settings.worker_name,
                "resultado_json": resultado,
                "tiempo_ms": tiempo_ms,
                "inicio_en": inicio_iso,
                "finalizado_en": fin_iso,
            },
        )

        logger.info(
            "[%s] Finalizada tarea reporte_id=%s en %d ms",
            settings.worker_name,
            reporte_id,
            tiempo_ms,
        )
        ch.basic_ack(delivery_tag=method.delivery_tag)

    except Exception as exc:
        fin_iso = _utc_now_iso()
        tiempo_ms = int((time.perf_counter() - inicio_perf) * 1000)
        logger.exception(
            "[%s] Error procesando reporte_id=%s: %s",
            settings.worker_name,
            reporte_id,
            exc,
        )
        if reporte_id is not None:
            try:
                actualizar_estado_reporte(
                    reporte_id,
                    {
                        "estado": "ERROR",
                        "worker_id": settings.worker_name,
                        "error_mensaje": str(exc),
                        "tiempo_ms": tiempo_ms,
                        "inicio_en": inicio_iso,
                        "finalizado_en": fin_iso,
                    },
                )
            except Exception as notify_exc:
                logger.error(
                    "[%s] No se pudo reportar el error a MS2: %s",
                    settings.worker_name,
                    notify_exc,
                )
        # Confirmamos el mensaje para evitar bucle infinito en errores de datos/lógica
        ch.basic_ack(delivery_tag=method.delivery_tag)


def iniciar_worker() -> None:
    logger.info(
        "[%s] Iniciando consumidor. Cola='%s' MS1='%s' MS2='%s'",
        settings.worker_name,
        settings.rabbitmq_queue,
        settings.ms1_url,
        settings.ms2_url,
    )

    while True:
        try:
            params = pika.URLParameters(settings.rabbitmq_url)
            connection = pika.BlockingConnection(params)
            channel = connection.channel()
            channel.queue_declare(queue=settings.rabbitmq_queue, durable=True)
            # Fair Dispatch: cada worker toma solo 1 tarea sin confirmar a la vez
            channel.basic_qos(prefetch_count=1)
            channel.basic_consume(
                queue=settings.rabbitmq_queue,
                on_message_callback=procesar_mensaje,
                auto_ack=False,
            )
            logger.info("[%s] Esperando tareas...", settings.worker_name)
            channel.start_consuming()
        except pika.exceptions.AMQPConnectionError as exc:
            logger.warning(
                "[%s] RabbitMQ no disponible (%s). Reintentando en 3s...",
                settings.worker_name,
                exc,
            )
            time.sleep(3)
        except KeyboardInterrupt:
            logger.info("[%s] Detenido por el usuario.", settings.worker_name)
            break


if __name__ == "__main__":
    iniciar_worker()
