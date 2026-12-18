from contextlib import asynccontextmanager

import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.routes import router
from app.models.classifier import ImageClassifier


logging.basicConfig(level=logging.INFO)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):

    logger.info(settings.MESSAGE)

    logger.info("Loading ResNet50 model...")

    app.state.classifier = ImageClassifier()

    logger.info(
        "AI model ready on %s",
        app.state.classifier.device
    )

    yield

    app.state.classifier = None

    logger.info("AI Vision backend stopped")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="GPU accelerated image classification API",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)

app.include_router(router)
