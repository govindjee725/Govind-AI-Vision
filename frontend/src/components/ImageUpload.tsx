import { useRef } from 'react'
import { UploadCloud, ImageIcon, X, ScanLine, LoaderCircle } from 'lucide-react'

interface Props {
  file: File | null
  preview: string
  loading: boolean
  onSelect: (file: File) => void
  onClear: () => void
  onAnalyze: () => void
}

export default function ImageUpload({
  file, preview, loading,
  onSelect, onClear, onAnalyze
}: Props) {
  const input = useRef<HTMLInputElement>(null)

  return (
    <section className="panel">
      <div className="panel-heading">
        <ImageIcon size={21} />
        <h2>Upload Image</h2>
      </div>

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        disabled={loading}
        onChange={e => {
          const selected = e.target.files?.[0]
          if (selected) onSelect(selected)
          e.target.value = ''
        }}
      />

      <div
        className="dropzone"
        onDragOver={e => e.preventDefault()}
        onDrop={e => {
          e.preventDefault()
          const selected = e.dataTransfer.files[0]
          if (selected && !loading) onSelect(selected)
        }}
      >
        {preview ? (
          <div className="preview-container">
            <img src={preview} alt="Selected image" />
            <button
              className="remove-button"
              disabled={loading}
              onClick={onClear}
              aria-label="Remove image"
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <button
            className="upload-placeholder"
            onClick={() => input.current?.click()}
            disabled={loading}
          >
            <UploadCloud size={48} />
            <h3>Drop your image here</h3>
            <p>or click to browse files</p>
            <span>JPG, PNG, WEBP · Maximum 3 MB</span>
          </button>
        )}
      </div>

      {file && (
        <div className="file-info">
          <span>{file.name}</span>
          <span>{(file.size / 1024).toFixed(1)} KB</span>
        </div>
      )}

      <button
        className="primary-button"
        disabled={!file || loading}
        onClick={onAnalyze}
      >
        {loading
          ? <LoaderCircle className="spin" size={20} />
          : <ScanLine size={20} />}
        {loading ? 'Analyzing with GPU...' : 'Analyze Image'}
      </button>
    </section>
  )
}
