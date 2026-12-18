from pydantic import BaseModel, Field


class Prediction(BaseModel):
    label: str
    confidence: float = Field(ge=0, le=100)


class ImageInformation(BaseModel):
    width: int
    height: int
    size_bytes: int


class PredictionResult(BaseModel):
    model: str
    device: str
    gpu_name: str | None
    inference_time_ms: float
    total_processing_time_ms: float
    predictions: list[Prediction]
    image: ImageInformation


class PredictionResponse(BaseModel):
    success: bool
    message: str
    result: PredictionResult
