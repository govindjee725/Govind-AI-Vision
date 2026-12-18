import { useState, useEffect } from 'react'
import { AlertCircle, Zap, ShieldCheck } from 'lucide-react'

import Header from './components/Header'
import ImageUpload from './components/ImageUpload'
import PredictionResults from './components/PredictionResults'
import GPUStatus from './components/GPUStatus'

import {
  predictImage,
  getGPUInfo,
  getHealth,
  getErrorMessage
} from './services/api'

import type { GPUInfo, PredictionResult } from './types/api'

import './App.css'

export default function App() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [gpu, setGPU] = useState<GPUInfo | null>(null)
  const [online, setOnline] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!file) {
      setPreview('')
      return
    }

    const url = URL.createObjectURL(file)
    setPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout>

    async function refresh() {
      try {
        const [health, gpuInfo] = await Promise.all([
          getHealth(),
          getGPUInfo()
        ])

        if (active) {
          setOnline(
            health.status === 'healthy' &&
            health.model_loaded &&
            health.cuda_available
          )
          setGPU(gpuInfo)
        }
      } catch {
        if (active) {
          setOnline(false)
          setGPU(null)
        }
      } finally {
        if (active) timer = setTimeout(refresh, 15000)
      }
    }

    refresh()

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  function selectImage(selected: File) {
    if (loading) return

    setError('')

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setError('Please select a JPG, PNG or WEBP image.')
      return
    }

    if (selected.size > 3 * 1024 * 1024) {
      setError('Image size must be less than or equal to 3 MB.')
      return
    }

    setFile(selected)
    setResult(null)
  }

  function clearImage() {
    if (loading) return
    setFile(null)
    setResult(null)
    setError('')
  }

  async function analyze() {
    if (!file || loading) return

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await predictImage(file)

      if (!response.success) {
        throw new Error('Prediction failed')
      }

      setResult(response.result)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <Header online={online} />

      <main className="main-content">
        <section className="hero">
          <div className="hero-tag">
            <Zap size={15} />
            SELF-HOSTED GPU INTELLIGENCE
          </div>

          <h1>See the world through <span>AI.</span></h1>

          <p>
            Real-time image recognition powered by deep learning
            and Govind GPU Cloud.
          </p>
        </section>

        <GPUStatus gpu={gpu} />

        {error && (
          <div className="error-message" role="alert">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <div className="workspace">
          <ImageUpload
            file={file}
            preview={preview}
            loading={loading}
            onSelect={selectImage}
            onClear={clearImage}
            onAnalyze={analyze}
          />

          <PredictionResults
            result={result}
            loading={loading}
          />
        </div>

        <div className="security-note">
          <ShieldCheck size={18} />
          Images are processed in memory by the AI backend.
        </div>
      </main>

      <footer>
        <strong>Jai Jai Shree Hit Harivansh</strong>
        <p>Govind AI Vision · Powered by Govind GPU Cloud</p>
        <small>Developed by Govind Kumar</small>
      </footer>
    </div>
  )
}
