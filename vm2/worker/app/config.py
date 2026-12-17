import os
import socket


class Settings:
    worker_name: str = os.getenv("WORKER_NAME", socket.gethostname())
    rabbitmq_url: str = os.getenv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq:5672/")
    rabbitmq_queue: str = os.getenv("RABBITMQ_QUEUE", "cola_reportes")
    ms1_url: str = os.getenv("MS1_URL", "http://192.168.56.10:8001").rstrip("/")
    ms2_url: str = os.getenv("MS2_URL", "http://ms2-reportes:8002").rstrip("/")
    http_timeout: float = float(os.getenv("HTTP_TIMEOUT", "15.0"))
    # Pausa opcional (segundos) para observar la concurrencia en la defensa.
    # Puedes ponerla en 0 en .env si quieres medir solo el tiempo puro de red y cálculo.
    processing_delay_seconds: float = float(os.getenv("PROCESSING_DELAY_SECONDS", "1.0"))


settings = Settings()
