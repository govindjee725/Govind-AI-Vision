import logging
import torch

from fastapi import (
    APIRouter,
    UploadFile,
    File,
    Request,
    HTTPException
)

from starlette.concurrency import run_in_threadpool

from app.core.config import settings
from app.schemas.prediction import PredictionResponse
from app.services.gpu_service import get_gpu_info
from app.services.inference import (
    run_inference,
    InferenceBusyError,
    GPUResourceError
)


router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/")
def root():
    return {
        "success": True,
        "message": settings.MESSAGE,
        "service": settings.APP_NAME,
        "version": settings.VERSION,
        "model": settings.MODEL_NAME
    }


@router.get("/health")
def health(request: Request):
    ready = getattr(
        request.app.state,
        "classifier",
        None
    ) is not None

    if not ready:
        raise HTTPException(
            status_code=503,
            detail="AI model is not ready"
        )

    return {
        "status": "healthy",
        "model_loaded": True,
        "cuda_available": torch.cuda.is_available()
    }


@router.get("/gpu")
def gpu():
    return {
        "success": True,
        "gpu": get_gpu_info()
    }


@router.get("/model")
def model_info(request: Request):
    classifier = request.app.state.classifier

    return {
        "success": True,
        "model": settings.MODEL_NAME,
        "framework": "PyTorch",
        "dataset": "ImageNet-1K",
        "classes": len(classifier.categories),
        "input_size": [224, 224],
        "device": str(classifier.device)
    }


@router.post(
    "/predict",
    response_model=PredictionResponse
)
async def predict(
    request: Request,
    file: UploadFile = File(...)
):
    try:
        data = await file.read(
            settings.MAX_UPLOAD_SIZE + 1
        )

        if len(data) > settings.MAX_UPLOAD_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Maximum image size is 3 MB"
            )

        result = await run_in_threadpool(
            run_inference,
            request.app.state.classifier,
            data
        )

        return {
            "success": True,
            "message": settings.MESSAGE,
            "result": result
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )

    except InferenceBusyError as exc:
        raise HTTPException(
            status_code=429,
            detail=str(exc),
            headers={"Retry-After": "3"}
        )

    except (GPUResourceError, torch.cuda.OutOfMemoryError):
        raise HTTPException(
            status_code=503,
            detail="GPU temporarily unavailable"
        )

    except HTTPException:
        raise

    except Exception:
        logger.exception("Prediction failed")

        raise HTTPException(
            status_code=500,
            detail="Image inference failed"
        )

    finally:
        await file.close()
