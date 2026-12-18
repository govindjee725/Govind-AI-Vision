export interface Prediction {
  label: string
  confidence: number
}

export interface PredictionResult {
  model: string
  device: string
  gpu_name: string | null
  inference_time_ms: number
  total_processing_time_ms: number
  predictions: Prediction[]
  image: {
    width: number
    height: number
    size_bytes: number
  }
}

export interface PredictionResponse {
  success: boolean
  message: string
  result: PredictionResult
}

export interface GPUInfo {
  cuda_available: boolean
  pytorch_version: string
  cuda_version: string | null
  device: string
  gpu_name?: string
  total_vram_gb?: number
  free_vram_gb?: number
  allocated_vram_mb?: number
}

export interface HealthResponse {
  status: string
  model_loaded: boolean
  cuda_available: boolean
}
