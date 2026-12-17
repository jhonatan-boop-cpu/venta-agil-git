from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:postgres@192.168.56.10:5432/db_reportes"
    rabbitmq_url: str = "amqp://guest:guest@localhost:5672/"
    rabbitmq_queue: str = "cola_reportes"

    class Config:
        env_file = ".env"


settings = Settings()
