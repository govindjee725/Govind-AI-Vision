FROM govind-cloud/gpu-compute:1.0.0

USER root

WORKDIR /vision

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    TORCH_HOME=/opt/torch-cache \
    REQUIRE_GPU=true

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

RUN mkdir -p /opt/torch-cache && \
    python -c "from torchvision.models import resnet50, ResNet50_Weights; resnet50(weights=ResNet50_Weights.DEFAULT)" && \
    chown -R 10001:10001 /opt/torch-cache

COPY --chown=10001:10001 app ./app

USER 10001:10001

EXPOSE 8000

ENTRYPOINT []

CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1", "--limit-concurrency", "8"]
