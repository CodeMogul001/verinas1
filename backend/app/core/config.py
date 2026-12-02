from decimal import Decimal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file="../.env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    app_name: str = "VeriNas API"
    api_prefix: str = "/api/v1"
    frontend_origin: str = "http://localhost:3000"
    database_url: str = "postgresql+asyncpg://verinas:verinas@localhost:5432/verinas"
    redis_url: str = "redis://localhost:6379/0"
    investigation_price_usdt0: Decimal = Decimal("0.10")
    xlayer_chain_id: int = 196
    xlayer_rpc_url: str = "https://rpc.xlayer.tech"
    xlayer_explorer_url: str = "https://www.okx.com/web3/explorer/xlayer"
    usdt0_token_address: str = "0x779Ded0c9e1022225f8E0630b35a9b54bE713736"
    usdt0_token_decimals: int = 6
    payments_contract_address: str | None = None
    registry_contract_address: str | None = None
    session_secret: str = "change-me-before-deployment"
    llm_api_key: str | None = None


settings = Settings()
