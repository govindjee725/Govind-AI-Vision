import threading
import time
import torch

from app.services.image_processor import process_image


INFERENCE_LOCK = threading.Lock()


class InferenceBusyError(Exception):
    pass


class GPUResourceError(Exception):
    pass


def run_inference(classifier, data: bytes):

    if not INFERENCE_LOCK.acquire(blocking=False):
        raise InferenceBusyError(
            "AI engine is busy. Please retry."
        )

    try:
        if classifier.device.type == "cuda":
            free, _ = torch.cuda.mem_get_info(0)

            if free < 2 * 1024**3:
                raise GPUResourceError(
                    "Insufficient available GPU memory"
                )

        start = time.perf_counter()

        image = process_image(data)

        width, height = image.size

        try:
            result = classifier.predict(image)
        finally:
            image.close()

        result["image"] = {
            "width": width,
            "height": height,
            "size_bytes": len(data)
        }

        result["total_processing_time_ms"] = round(
            (time.perf_counter() - start) * 1000,
            4
        )

        return result

    finally:
        INFERENCE_LOCK.release()
