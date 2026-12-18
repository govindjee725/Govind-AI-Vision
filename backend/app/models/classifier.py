import time
import torch

from torchvision.models import (
    resnet50,
    ResNet50_Weights
)

from app.core.config import settings


class ImageClassifier:

    def __init__(self):
        if settings.REQUIRE_GPU and not torch.cuda.is_available():
            raise RuntimeError("CUDA GPU is required")

        self.device = torch.device(
            "cuda:0" if torch.cuda.is_available()
            else "cpu"
        )

        self.weights = ResNet50_Weights.DEFAULT

        self.categories = self.weights.meta["categories"]

        self.transform = self.weights.transforms()

        self.model = resnet50(
            weights=self.weights
        ).to(self.device)

        self.model.eval()

        self.warmup()

    def synchronize(self):
        if self.device.type == "cuda":
            torch.cuda.synchronize(self.device)

    def warmup(self):
        sample = torch.zeros(
            1, 3, 224, 224,
            device=self.device
        )

        with torch.inference_mode():
            self.model(sample)

        self.synchronize()

    def predict(self, image):
        tensor = self.transform(image)

        tensor = tensor.unsqueeze(0).to(self.device)

        self.synchronize()

        start = time.perf_counter()

        with torch.inference_mode():
            logits = self.model(tensor)

        self.synchronize()

        inference_ms = (
            time.perf_counter() - start
        ) * 1000

        probabilities = torch.softmax(
            logits[0], dim=0
        )

        scores, indices = torch.topk(
            probabilities,
            settings.TOP_K
        )

        predictions = []

        for score, index in zip(
            scores.cpu().tolist(),
            indices.cpu().tolist()
        ):
            predictions.append({
                "label": self.categories[index],
                "confidence": round(score * 100, 4)
            })

        return {
            "model": settings.MODEL_NAME,
            "device": str(self.device),
            "gpu_name": (
                torch.cuda.get_device_name(0)
                if self.device.type == "cuda"
                else None
            ),
            "inference_time_ms": round(inference_ms, 4),
            "predictions": predictions
        }
