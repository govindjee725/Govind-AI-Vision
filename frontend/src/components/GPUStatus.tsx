import { Cpu, MemoryStick, BrainCircuit, Activity } from 'lucide-react'
import type { GPUInfo } from '../types/api'

export default function GPUStatus({ gpu }: { gpu: GPUInfo | null }) {
  return (
    <div className="metrics-grid">
      <div className="metric-card">
        <Cpu />
        <span>GPU ENGINE</span>
        <strong>{gpu?.gpu_name || 'Unavailable'}</strong>
        <small>Govind GPU Cloud</small>
      </div>

      <div className="metric-card">
        <MemoryStick />
        <span>AVAILABLE VRAM</span>
        <strong>
          {gpu?.free_vram_gb != null
            ? `${gpu.free_vram_gb.toFixed(2)} GiB`
            : 'Unavailable'}
        </strong>
        <small>Total: {gpu?.total_vram_gb ?? '—'} GiB</small>
      </div>

      <div className="metric-card">
        <BrainCircuit />
        <span>AI MODEL</span>
        <strong>ResNet50</strong>
        <small>ImageNet · 1,000 classes</small>
      </div>

      <div className="metric-card">
        <Activity />
        <span>COMPUTE ENGINE</span>
        <strong>
          {gpu ? (gpu.cuda_available ? 'CUDA Enabled' : 'CPU Mode') : 'Unavailable'}
        </strong>
        <small>CUDA {gpu?.cuda_version || '—'}</small>
      </div>
    </div>
  )
}
