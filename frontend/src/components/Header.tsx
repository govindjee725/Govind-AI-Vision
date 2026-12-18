import { ScanEye, Cpu } from 'lucide-react'

export default function Header({ online }: { online: boolean }) {
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-icon">
          <ScanEye size={28} />
        </div>
        <div>
          <h2>Govind AI Vision</h2>
          <span>GPU POWERED INTELLIGENCE</span>
        </div>
      </div>

      <div className={`status ${online ? 'online' : 'offline'}`}>
        <Cpu size={16} />
        {online ? 'GPU Cloud Online' : 'Cloud Unavailable'}
      </div>
    </header>
  )
}
