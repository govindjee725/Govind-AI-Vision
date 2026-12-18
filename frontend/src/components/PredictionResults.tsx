import { BrainCircuit, Sparkles, LoaderCircle } from 'lucide-react'
import type { PredictionResult } from '../types/api'

interface Props {
  result: PredictionResult | null
  loading: boolean
}

export default function PredictionResults({ result, loading }: Props) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <BrainCircuit size={21} />
        <h2>AI Analysis</h2>
      </div>

      {loading ? (
        <div className="empty-state">
          <LoaderCircle size={48} className="spin" />
          <h3>Neural network processing</h3>
          <p>Executing inference on Govind GPU Cloud</p>
        </div>
      ) : !result ? (
        <div className="empty-state">
          <BrainCircuit size={56} />
          <h3>Ready for analysis</h3>
          <p>Upload an image to discover AI predictions.</p>
        </div>
      ) : (
        <>
          <div className="top-result">
            <Sparkles size={24} />
            <div>
              <span>TOP PREDICTION</span>
              <h2>{result.predictions[0]?.label}</h2>
            </div>
            <strong>
              {result.predictions[0]?.confidence.toFixed(1)}%
            </strong>
          </div>

          <div className="predictions">
            {result.predictions.map((prediction, index) => (
              <div className="prediction" key={prediction.label}>
                <div className="prediction-label">
                  <span>{index + 1}. {prediction.label}</span>
                  <strong>{prediction.confidence.toFixed(2)}%</strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${prediction.confidence}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="result-metrics">
            <div>
              <span>GPU inference</span>
              <strong>{result.inference_time_ms.toFixed(2)} ms</strong>
            </div>
            <div>
              <span>Total processing</span>
              <strong>{result.total_processing_time_ms.toFixed(2)} ms</strong>
            </div>
            <div>
              <span>Resolution</span>
              <strong>{result.image.width} × {result.image.height}</strong>
            </div>
            <div>
              <span>Device</span>
              <strong>{result.device}</strong>
            </div>
          </div>

          <p className="model-note">
            Confidence scores represent model predictions,
            not guaranteed identification accuracy.
          </p>
        </>
      )}
    </section>
  )
}
