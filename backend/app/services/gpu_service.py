import torch


def get_gpu_info():
    available = torch.cuda.is_available()

    info = {
        "cuda_available": available,
        "pytorch_version": str(torch.__version__),
        "cuda_version": torch.version.cuda,
        "device": "cpu"
    }

    if available:
        props = torch.cuda.get_device_properties(0)
        free, total = torch.cuda.mem_get_info(0)

        info.update({
            "device": "cuda:0",
            "gpu_name": props.name,
            "gpu_count": torch.cuda.device_count(),
            "total_vram_gb": round(total / 1024**3, 2),
            "free_vram_gb": round(free / 1024**3, 2),
            "allocated_vram_mb": round(
                torch.cuda.memory_allocated(0) / 1024**2,
                2
            ),
            "compute_capability": [
                props.major,
                props.minor
            ]
        })

    return info
