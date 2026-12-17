from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    ms1_url: str = "http://ms1-negocio:8001"
    ms2_url: str = "http://192.168.56.20:8002"
    request_timeout: float = 10.0

    class Config:
        env_file = ".env"


settings = Settings()
