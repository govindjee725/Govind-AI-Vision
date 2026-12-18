from io import BytesIO
from PIL import Image, ImageOps, UnidentifiedImageError
from app.core.config import settings


Image.MAX_IMAGE_PIXELS = settings.MAX_IMAGE_PIXELS


def process_image(data: bytes):
    if not data:
        raise ValueError("Image is empty")

    if len(data) > settings.MAX_UPLOAD_SIZE:
        raise ValueError("Image exceeds 3 MB limit")

    try:
        with Image.open(BytesIO(data)) as image:
            if image.format not in settings.ALLOWED_IMAGE_FORMATS:
                raise ValueError("Unsupported image format")

            if image.width * image.height > settings.MAX_IMAGE_PIXELS:
                raise ValueError("Image resolution is too large")

            image.verify()

        with Image.open(BytesIO(data)) as image:
            image = ImageOps.exif_transpose(image)
            image = image.convert("RGB")
            image.load()

            return image

    except (
        UnidentifiedImageError,
        Image.DecompressionBombError,
        OSError,
        SyntaxError
    ) as exc:
        raise ValueError("Invalid or unsafe image") from exc
