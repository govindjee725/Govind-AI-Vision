import os


class Settings:
    APP_NAME = "Govind AI Vision"
    VERSION = "1.0.0"

    MESSAGE = "Jai Jai Shree Hit Harivansh"

    MODEL_NAME = "ResNet50"
    MAX_UPLOAD_SIZE = 3 * 1024 * 1024
    MAX_IMAGE_PIXELS = 20_000_000
    TOP_K = 5

    REQUIRE_GPU = os.getenv(
        "REQUIRE_GPU", "true"
    ).lower() == "true"

    ALLOWED_IMAGE_FORMATS = {
        "JPEG", "PNG", "WEBP"
    }

    ALLOWED_ORIGINS = [
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ]


settings = Settings()
