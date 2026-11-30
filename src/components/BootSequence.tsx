import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import './BootSequence.css'

type BootSequenceProps = {
  onFinish: () => void
  reducedMotion?: boolean
}

const stages = [
  { at: 0, code: '01', label: '正在初始化系统内核', detail: 'MSPM0G3519 CORE' },
  { at: 24, code: '02', label: '正在连接双轮驱动协议', detail: 'DUAL DRIVE · CAN FD' },
  { at: 49, code: '03', label: '正在构建传感器矩阵', detail: 'IMU · GRAYSCALE · BMS' },
  { at: 74, code: '04', label: '正在载入运动安全策略', detail: 'SAFETY PROTOCOL' },
  { at: 100, code: '05', label: '系统准备就绪', detail: 'ALL SYSTEMS READY' },
]

function seededRandom(seed: number) {
  let value = seed
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

export default function BootSequence({ onFinish, reducedMotion = false }: BootSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const finishRef = useRef(onFinish)
  const exitTimer = useRef<number | undefined>(undefined)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    finishRef.current = onFinish
  }, [onFinish])

  useEffect(() => {
    const duration = reducedMotion ? 700 : 5200
    const started = performance.now()
    const timer = window.setInterval(() => {
      const value = Math.min(100, ((performance.now() - started) / duration) * 100)
      setProgress(value)
      if (value >= 100) {
        window.clearInterval(timer)
        setReady(true)
      }
    }, reducedMotion ? 100 : 45)
    return () => window.clearInterval(timer)
  }, [reducedMotion])

  useEffect(() => () => window.clearTimeout(exitTimer.current), [])

  const finish = useCallback((force = false) => {
    if (leaving || (!ready && !force)) return
    setLeaving(true)
    exitTimer.current = window.setTimeout(() => finishRef.current(), reducedMotion ? 100 : 720)
  }, [ready, leaving, reducedMotion])

  useEffect(() => {
    if (!ready) return
    const handler = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      event.preventDefault()
      finish()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [ready, finish])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return
    const random = seededRandom(20261130)
    const particles = Array.from({ length: 72 }, () => ({
      x: random(), y: random(), vx: (random() - .5) * .000025, vy: (random() - .5) * .000025,
      size: .5 + random() * 1.5, phase: random() * Math.PI * 2,
    }))
    let width = 0
    let height = 0
    let frame = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    const draw = (time: number) => {
      context.clearRect(0, 0, width, height)
      const points = particles.map((particle) => {
        if (!reducedMotion) {
          particle.x = (particle.x + particle.vx * 16 + 1) % 1
          particle.y = (particle.y + particle.vy * 16 + 1) % 1
        }
        return {
          x: particle.x * width,
          y: particle.y * height + Math.sin(time * .0005 + particle.phase) * 7,
          size: particle.size,
        }
      })
      for (let i = 0; i < points.length; i++) {
        const a = points[i]
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j]
          const distance = Math.hypot(a.x - b.x, a.y - b.y)
          if (distance < 145) {
            context.strokeStyle = `rgba(64, 203, 255, ${(1 - distance / 145) * .14})`
            context.lineWidth = .55
            context.beginPath()
            context.moveTo(a.x, a.y)
            context.lineTo(b.x, b.y)
            context.stroke()
          }
        }
        const glow = .35 + Math.sin(time * .0015 + particles[i].phase) * .18
        context.fillStyle = `rgba(111, 225, 255, ${glow})`
        context.beginPath()
        context.arc(a.x, a.y, a.size, 0, Math.PI * 2)
        context.fill()
      }
      if (!reducedMotion) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [reducedMotion])

  const stage = [...stages].reverse().find((item) => progress >= item.at) || stages[0]

  return (
    <div
      className={`boot-sequence ${ready ? 'is-ready' : ''} ${leaving ? 'is-leaving' : ''} ${reducedMotion ? 'is-reduced' : ''}`}
      role="dialog"
      aria-label="整形科技系统启动动画"
      onClick={() => finish()}
    >
      <canvas ref={canvasRef} className="boot-particles" aria-hidden="true" />
      <div className="boot-grid" aria-hidden="true" />
      <div className="boot-radar" aria-hidden="true" />
      <div className="boot-scan" aria-hidden="true" />
      <div className="boot-noise" aria-hidden="true" />

      <header className="boot-topbar">
        <div><span className="boot-live-dot" />INT / SYSTEM BOOT</div>
        <button onClick={(event) => { event.stopPropagation(); finish(true) }}>跳过动画 <ArrowRight size={15} /></button>
      </header>

      <div className="boot-coordinate coordinate-left" aria-hidden="true">X 026.118&nbsp;&nbsp; Y 108.042</div>
      <div className="boot-coordinate coordinate-right" aria-hidden="true">INTELLIGENT SYSTEM / 2026</div>

      <main className="boot-core">
        <div className="boot-logo-system" aria-label="int 图标">
          <div className="logo-orbit orbit-a"><i /><i /></div>
          <div className="logo-orbit orbit-b"><i /></div>
          <div className="logo-orbit orbit-c" />
          <div className="logo-corners"><i /><i /><i /><i /></div>
          <div className="boot-logo-mark"><span>int</span><b /></div>
          <div className="logo-scanline" />
        </div>
        <div className="boot-brand">
          <div><span>整</span><span>形</span><span>科</span><span>技</span></div>
          <p>INTELLIGENT ROBOTICS SYSTEM</p>
        </div>

        <div className="boot-progress">
          <div className="boot-stage"><span><b>{stage.code}</b>{stage.label}</span><strong>{Math.floor(progress).toString().padStart(3, '0')}<small>%</small></strong></div>
          <div className="boot-track"><span style={{ width: `${progress}%` }} /><i style={{ left: `${progress}%` }} /></div>
          <div className="boot-stage-detail"><span>{stage.detail}</span><span>BOOT SEQUENCE / 1.0.0</span></div>
        </div>
      </main>

      <div className="boot-enter-prompt" aria-live="polite">
        <span className="enter-key-icon"><i /><i /><i /></span>
        <strong>按任意键进入</strong>
        <p>PRESS ANY KEY OR CLICK TO CONTINUE</p>
      </div>

      <footer className="boot-footer">
        <span>GUGAPi CONTROL WORKSTATION</span>
        <div><i />CORE</div><div><i />DRIVE</div><div><i />SENSOR</div><div><i />SAFETY</div>
        <span>DESIGNED FOR PRECISION</span>
      </footer>
    </div>
  )
}
