import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BatteryMedium,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleStop,
  Clock3,
  Command,
  Compass,
  Cpu,
  Database,
  Download,
  Gamepad2,
  Gauge,
  LayoutDashboard,
  MoreHorizontal,
  Pause,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Thermometer,
  Usb,
  Waves,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Robot3D from './components/Robot3D'
import AttitudeCube3D from './components/AttitudeCube3D'
import BootSequence from './components/BootSequence'
import './App.css'

type PageKey = 'overview' | 'motion' | 'monitor' | 'parameters' | 'capture' | 'settings'
type MotionMode = '双轮速度' | '相对定位' | '直行' | '转向' | '圆弧'

type LogEntry = {
  time: string
  direction: 'TX' | 'RX' | 'SYS'
  text: string
}

const navItems: { key: PageKey; label: string; icon: LucideIcon }[] = [
  { key: 'overview', label: '总览', icon: LayoutDashboard },
  { key: 'motion', label: '运动', icon: Gamepad2 },
  { key: 'monitor', label: '监测', icon: Activity },
  { key: 'parameters', label: '调参', icon: SlidersHorizontal },
  { key: 'capture', label: '采集', icon: Database },
]

const pageMeta: Record<PageKey, { eyebrow: string; title: string; subtitle: string }> = {
  overview: { eyebrow: 'WORKSPACE / 01', title: '设备总览', subtitle: '整车状态、双轮反馈与供电信息，尽在一屏。' },
  motion: { eyebrow: 'CONTROL / 02', title: '运动控制', subtitle: '以清晰的参数和即时的反馈，完成每一次动作。' },
  monitor: { eyebrow: 'TELEMETRY / 03', title: '实时监测', subtitle: '从底盘到传感器，持续掌握每个关键信号。' },
  parameters: { eyebrow: 'TUNING / 04', title: '节点调参', subtitle: '左右节点独立管理，草稿、应用与保存泾渭分明。' },
  capture: { eyebrow: 'RECORD / 05', title: '数据采集', subtitle: '记录真实反馈，保留每一次试验的完整上下文。' },
  settings: { eyebrow: 'PREFERENCES / 06', title: '系统设置', subtitle: '连接、显示与安全偏好，简单而明确。' },
}

const initialLogs: LogEntry[] = [
  { time: '10:24:18.204', direction: 'RX', text: 'OK 1 STATE ready=1 running=0 trip=0 valid=3 speed_valid=3' },
  { time: '10:24:18.106', direction: 'TX', text: '#GUGA 1 STATE GET' },
  { time: '10:24:17.982', direction: 'SYS', text: '演示会话已建立 · 115200 8N1' },
]

const parameterRows = [
  { id: '0x0404', key: 'out.kp_q16', defaultValue: '3400', unit: 'Q16', range: '0 — 1000000', access: '停机可写' },
  { id: '0x0405', key: 'out.ki_q16', defaultValue: '13107', unit: 'Q16', range: '0 — 1000000', access: '停机可写' },
  { id: '0x0406', key: 'out.ff_gain_q16', defaultValue: '7640', unit: 'Q16', range: '0 — 1000000', access: '停机可写' },
  { id: '0x0806', key: 'axis.max_speed_mrpm', defaultValue: '100000', unit: 'mRPM', range: '1 — 100000', access: '停机可写' },
  { id: '0x0807', key: 'axis.max_accel_rpm_s', defaultValue: '1000', unit: 'rpm/s', range: '1 — 5000', access: '停机可写' },
  { id: '0x0607', key: 'pos.tolerance_mdeg', defaultValue: '500', unit: 'mdeg', range: '1 — 360000', access: '停机可写' },
]

function RobotVisual({ running }: { running: boolean }) {
  return (
    <div className={`robot-stage robot-stage-3d ${running ? 'is-running' : ''}`}>
      <Robot3D running={running} />
      <span className="wheel-tag wheel-left">LEFT · 02</span>
      <span className="wheel-tag wheel-right">RIGHT · 01</span>
    </div>
  )
}

function BatteryRing() {
  return (
    <div className="battery-ring" aria-label="电池电量 78%">
      <svg viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="49" fill="none" stroke="#e8e8ed" strokeWidth="9" />
        <circle cx="60" cy="60" r="49" fill="none" stroke="#30d158" strokeWidth="9" strokeLinecap="round" strokeDasharray="307.88" strokeDashoffset="67.73" transform="rotate(-90 60 60)" />
      </svg>
      <div><strong>78<span>%</span></strong><small>电量充足</small></div>
    </div>
  )
}

function TelemetryChart({ large = false, tick = 0, running = false, target = 20 }: { large?: boolean; tick?: number; running?: boolean; target?: number }) {
  const points = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => {
      const base = running ? target : 18
      const left = Math.max(2, base + Math.sin((i + tick) * .24) * 7 + Math.sin(i * .71) * 2)
      const right = Math.max(1, base * .82 + Math.cos((i + tick) * .21) * 6 + Math.sin(i * .46) * 2)
      return { left, right }
    })
  }, [tick, running, target])
  const width = 900
  const height = large ? 300 : 220
  const toPath = (key: 'left' | 'right') => points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${(i / (points.length - 1)) * width} ${height - (p[key] / 50) * height}`).join(' ')
  const leftPath = toPath('left')
  const rightPath = toPath('right')
  return (
    <div className={`telemetry-chart ${large ? 'large' : ''}`}>
      <div className="chart-y-labels"><span>50</span><span>25</span><span>0</span></div>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-label="左右轮实时转速曲线">
        <defs>
          <linearGradient id={`blueArea-${large}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a84ff" stopOpacity=".20" />
            <stop offset="1" stopColor="#0a84ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, .25, .5, .75, 1].map((p) => <line key={p} x1="0" x2={width} y1={p * height} y2={p * height} stroke="#dfe3e9" strokeDasharray="3 8" />)}
        <path d={`${leftPath} L ${width} ${height} L 0 ${height} Z`} fill={`url(#blueArea-${large})`} />
        <path d={leftPath} fill="none" stroke="#0a84ff" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        <path d={rightPath} fill="none" stroke="#8e8dff" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="chart-x-labels"><span>−60 s</span><span>−45 s</span><span>−30 s</span><span>−15 s</span><span>现在</span></div>
    </div>
  )
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return <button className={`switch ${checked ? 'on' : ''}`} role="switch" aria-checked={checked} aria-label={label} onClick={onChange}><span /></button>
}

function App() {
  const [showIntro, setShowIntro] = useState(true)
  const [page, setPage] = useState<PageKey>('overview')
  const [connected, setConnected] = useState(true)
  const [running, setRunning] = useState(false)
  const [tick, setTick] = useState(0)
  const [toast, setToast] = useState('')
  const [mode, setMode] = useState<MotionMode>('双轮速度')
  const [leftTarget, setLeftTarget] = useState(20)
  const [rightTarget, setRightTarget] = useState(20)
  const [duration, setDuration] = useState(1500)
  const [heading, setHeading] = useState(true)
  const [recording, setRecording] = useState(false)
  const [samples, setSamples] = useState(12840)
  const [node, setNode] = useState<'left' | 'right'>('left')
  const [search, setSearch] = useState('')
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(parameterRows.map((row) => [row.key, row.defaultValue])))
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs)
  const [chartTab, setChartTab] = useState('轮速')
  const [settings, setSettings] = useState({ autoReconnect: true, reducedMotion: false, safeConfirm: true, logAutoScroll: true, captureNotice: true })

  const notify = useCallback((message: string) => setToast(message), [])

  useEffect(() => {
    if (!connected) return
    const timer = window.setInterval(() => setTick((value) => value + 1), 1600)
    return () => window.clearInterval(timer)
  }, [connected])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!recording) return
    const timer = window.setInterval(() => setSamples((value) => value + 100), 1000)
    return () => window.clearInterval(timer)
  }, [recording])

  const emergencyStop = useCallback(() => {
    setRunning(false)
    setLeftTarget(0)
    setRightTarget(0)
    setLogs((items) => [{ time: new Date().toLocaleTimeString('zh-CN', { hour12: false }) + '.000', direction: 'TX', text: '~  ·  立即请求停车（演示）' }, ...items])
    notify('停车请求已记录 · 双轮目标已归零')
  }, [notify])

  useEffect(() => {
    if (showIntro) return
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      if (event.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        event.preventDefault()
        emergencyStop()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [emergencyStop, showIntro])

  const command = useMemo(() => {
    if (mode === '双轮速度') return `Vs ${leftTarget} ${rightTarget} ${duration}`
    if (mode === '相对定位') return `Vp 25 25 ${Math.max(1, leftTarget)} 4000`
    if (mode === '直行') return `Vm 300 ${Math.max(1, leftTarget)} 12000`
    if (mode === '转向') return `Va 90 ${Math.max(1, leftTarget)} 6000`
    return `Vc 600 360 ${Math.max(1, leftTarget)} 10000`
  }, [mode, leftTarget, rightTarget, duration])

  const runCommand = (text = command) => {
    if (!connected) {
      notify('请先连接演示设备')
      return
    }
    setRunning(true)
    setLogs((items) => [{ time: new Date().toLocaleTimeString('zh-CN', { hour12: false }) + '.000', direction: 'TX', text: `${text}（演示）` }, ...items])
    notify(`动作已受理 · ${text}`)
  }

  const exportCsv = () => {
    const rows = ['timestamp,left_rpm,right_rpm,valid', ...Array.from({ length: 20 }, (_, i) => `2026-11-30T10:24:${String(i).padStart(2, '0')}.000,${(20 + Math.sin(i) * 2).toFixed(2)},${(19 + Math.cos(i) * 2).toFixed(2)},3`)]
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'gugapi-demo-capture.csv'
    link.click()
    URL.revokeObjectURL(url)
    notify('演示采集数据已导出')
  }

  const renderHeading = (action?: React.ReactNode) => (
    <div className="page-heading">
      <div><span className="eyebrow">{pageMeta[page].eyebrow}</span><h1>{pageMeta[page].title}</h1><p>{pageMeta[page].subtitle}</p></div>
      {action}
    </div>
  )

  const overview = () => (
    <>
      {renderHeading(<button className="button secondary" onClick={() => notify('状态已刷新 · 数据龄期 12 ms')}><RefreshCw size={16} />刷新状态</button>)}
      <div className="overview-grid">
        <section className="card vehicle-card">
          <div className="card-header"><div><span className="section-kicker">CHASSIS</span><h2>双轮底盘</h2></div><span className={`status-pill ${running ? 'blue' : 'green'}`}><i />{running ? '运动中' : connected ? '已就绪' : '未连接'}</span></div>
          <RobotVisual running={running} />
          <div className="wheel-stats">
            {[{ name: '左轮', id: '节点 02', value: running ? leftTarget : 0, color: 'blue' }, { name: '右轮', id: '节点 01', value: running ? rightTarget : 0, color: 'purple' }].map((wheel) => (
              <div className="wheel-stat" key={wheel.name}>
                <div><span>{wheel.name} <small>{wheel.id}</small></span><strong>{wheel.value.toFixed(1)} <em>rpm</em></strong></div>
                <div className="mini-track"><span className={wheel.color} style={{ width: `${Math.min(100, Math.abs(wheel.value))}%` }} /></div>
                <p><span><Check size={12} />反馈有效</span><span>10 ms</span></p>
              </div>
            ))}
          </div>
        </section>
        <section className="card battery-card">
          <div className="card-header"><div><span className="section-kicker">POWER</span><h2>车载电池</h2></div><BatteryMedium size={21} /></div>
          <BatteryRing />
          <div className="battery-details"><div><span>总电压</span><strong>12.64 <small>V</small></strong></div><div><span>电流</span><strong>−0.82 <small>A</small></strong></div><div><span>温度</span><strong>28.4 <small>°C</small></strong></div></div>
        </section>
        <section className="card link-card">
          <div className="card-header"><div><span className="section-kicker">CONNECTION</span><h2>通信链路</h2></div><span className="icon-soft"><Usb size={18} /></span></div>
          <div className="link-main"><strong>115200</strong><span>baud · 8N1</span></div>
          <div className="link-row"><span>UART3</span><b>稳定</b></div>
          <div className="link-row"><span>CAN2</span><b>500K / 2M</b></div>
          <div className="link-footer"><span><i />数据同步中</span><span>12 ms</span></div>
        </section>
      </div>
      <div className="lower-grid">
        <section className="card chart-card">
          <div className="card-header chart-header"><div><span className="section-kicker">REAL-TIME</span><h2>运行动态</h2></div><div className="segmented small">{['轮速', '位置', '电流'].map((tab) => <button key={tab} className={chartTab === tab ? 'active' : ''} onClick={() => setChartTab(tab)}>{tab}</button>)}</div></div>
          <div className="chart-legend"><span><i className="blue" />左轮 <b>{running ? leftTarget : 18}.0 rpm</b></span><span><i className="purple" />右轮 <b>{running ? rightTarget : 16}.4 rpm</b></span><span className="live"><i />LIVE</span></div>
          <TelemetryChart tick={tick} running={running} target={leftTarget || 20} />
        </section>
        <section className="card activity-card">
          <div className="card-header"><div><span className="section-kicker">ACTIVITY</span><h2>最近动作</h2></div><button className="icon-button" aria-label="更多"><MoreHorizontal size={20} /></button></div>
          <div className="activity-list">
            <div className="activity-item"><span className="activity-icon success"><Check size={16} /></span><div><strong>双轮状态查询</strong><p>STATE · valid=3</p></div><time>刚刚</time></div>
            <div className="activity-item"><span className="activity-icon blue"><RotateCcw size={16} /></span><div><strong>圆周任务</strong><p>R 600 mm · 360°</p></div><time>2 分钟</time></div>
            <div className="activity-item"><span className="activity-icon neutral"><Square size={14} /></span><div><strong>确认停车</strong><p>settled=1 · trip=0</p></div><time>5 分钟</time></div>
          </div>
          <button className="text-button" onClick={() => setPage('capture')}>查看全部记录 <ArrowRight size={15} /></button>
        </section>
      </div>
    </>
  )

  const motion = () => (
    <>
      {renderHeading(<span className="safety-chip"><ShieldCheck size={16} />台架模式 · 低速优先</span>)}
      <div className="motion-layout">
        <section className="card motion-editor">
          <div className="card-header"><div><span className="section-kicker">MOTION BUILDER</span><h2>创建动作</h2></div><span className="status-pill green"><i />双轮已就绪</span></div>
          <div className="segmented mode-tabs">{(['双轮速度', '相对定位', '直行', '转向', '圆弧'] as MotionMode[]).map((item) => <button key={item} className={mode === item ? 'active' : ''} onClick={() => setMode(item)}>{item}</button>)}</div>
          <div className="control-form">
            <label><span>左轮目标速度 <small>−100 — 100 rpm</small></span><div className="number-input"><input type="number" min="-100" max="100" value={leftTarget} onChange={(e) => setLeftTarget(Math.max(-100, Math.min(100, Number(e.target.value))))} /><b>rpm</b></div><input className="range" type="range" min="-100" max="100" value={leftTarget} onChange={(e) => setLeftTarget(Number(e.target.value))} /></label>
            <label><span>右轮目标速度 <small>−100 — 100 rpm</small></span><div className="number-input"><input type="number" min="-100" max="100" value={rightTarget} onChange={(e) => setRightTarget(Math.max(-100, Math.min(100, Number(e.target.value))))} /><b>rpm</b></div><input className="range purple-range" type="range" min="-100" max="100" value={rightTarget} onChange={(e) => setRightTarget(Number(e.target.value))} /></label>
            <label className="duration-field"><span>指令时限 <small>1 — 5000 ms</small></span><div className="number-input"><input type="number" min="1" max="5000" value={duration} onChange={(e) => setDuration(Math.max(1, Math.min(5000, Number(e.target.value))))} /><b>ms</b></div></label>
          </div>
          <div className="command-preview"><div><Command size={16} /><span>命令预览</span><b>ASCII</b></div><code>{command}<span className="cursor" /></code></div>
          <div className="motion-3d-preview">
            <div className="preview-heading"><span>3D 动作预览</span><b className={running ? 'active' : ''}><i />{running ? '实时执行中' : '等待执行'}</b></div>
            <Robot3D running={running} />
            <span className="preview-speed left">LEFT <strong>{running ? leftTarget : 0}<small> rpm</small></strong></span>
            <span className="preview-speed right">RIGHT <strong>{running ? rightTarget : 0}<small> rpm</small></strong></span>
          </div>
          <div className="motion-actions"><button className="button secondary" onClick={() => { setLeftTarget(20); setRightTarget(20); setDuration(1500) }}><RotateCcw size={16} />恢复预设</button><button className="button primary" onClick={() => runCommand()}><Play size={16} fill="currentColor" />执行动作</button></div>
        </section>
        <section className="card direction-card">
          <div className="card-header"><div><span className="section-kicker">QUICK CONTROL</span><h2>方向点动</h2></div><Gauge size={20} /></div>
          <p className="muted">点击方向发送 1.5 秒限速动作</p>
          <div className="jog-metrics"><div><span>线速度</span><strong>60 <small>mm/s</small></strong></div><div><span>角速度</span><strong>30 <small>°/s</small></strong></div></div>
          <div className="direction-pad">
            <button className="direction up" onClick={() => runCommand('Vx 60 0 1500')} aria-label="前进"><ArrowUp /></button>
            <button className="direction left" onClick={() => runCommand('Vx 0 30 1500')} aria-label="左转"><ArrowLeft /></button>
            <button className="direction stop" onClick={emergencyStop} aria-label="停止"><Square fill="currentColor" /></button>
            <button className="direction right" onClick={() => runCommand('Vx 0 r30 1500')} aria-label="右转"><ArrowRight /></button>
            <button className="direction down" onClick={() => runCommand('Vx r60 0 1500')} aria-label="后退"><ArrowDown /></button>
          </div>
          <div className="setting-row"><div><strong>航向辅助</strong><span>IMU 已校准 · 数据新鲜</span></div><Switch checked={heading} onChange={() => setHeading(!heading)} label="航向辅助" /></div>
          <div className="safety-note"><ShieldCheck size={18} /><p>首次联调请固定车架并悬空车轮。离开点动页面时，应主动发送停车请求。</p></div>
        </section>
      </div>
      <section className="card motion-history">
        <div className="card-header"><div><span className="section-kicker">CURRENT SESSION</span><h2>动作状态</h2></div><span className="mono">motion_id = {running ? '18' : '17'}</span></div>
        <div className="motion-steps">{['参数校验', '主控受理', '双轮执行', '停稳确认'].map((step, index) => <div className={`${running || index < 2 ? 'done' : ''} ${running && index === 2 ? 'current' : ''}`} key={step}><span>{index < 2 || (running && index !== 2) ? <Check size={14} /> : index + 1}</span><p>{step}</p></div>)}</div>
      </section>
    </>
  )

  const monitor = () => (
    <>
      {renderHeading(<div className="live-badge"><i />10 Hz 实时刷新</div>)}
      <div className="metric-grid">
        <section className="card metric-card"><span className="metric-icon blue"><Compass size={21} /></span><div><p>航向角</p><strong>126.8<small>°</small></strong><span className="trend">IMU 已校准</span></div></section>
        <section className="card metric-card"><span className="metric-icon green"><Zap size={21} /></span><div><p>母线电压</p><strong>12.64<small>V</small></strong><span className="trend">BQ40Z80 在线</span></div></section>
        <section className="card metric-card"><span className="metric-icon orange"><Thermometer size={21} /></span><div><p>电池温度</p><strong>28.4<small>°C</small></strong><span className="trend">工作正常</span></div></section>
        <section className="card metric-card"><span className="metric-icon purple"><Waves size={21} /></span><div><p>总线负载</p><strong>18.2<small>%</small></strong><span className="trend">丢帧 0</span></div></section>
      </div>
      <div className="monitor-grid">
        <section className="card attitude-card"><div className="card-header"><div><span className="section-kicker">IMU · ICM</span><h2>姿态仪</h2></div><span className="status-pill green"><i />连续数据</span></div><div className="attitude-visual"><AttitudeCube3D roll={0.42} pitch={-1.08} yaw={126.8} /><div className="attitude-values"><div><span>ROLL</span><strong>+0.42°</strong></div><div><span>PITCH</span><strong>−1.08°</strong></div><div><span>YAW</span><strong>126.80°</strong></div></div></div><div className="sensor-footer"><span>采样 10 Hz</span><span>cal = 3</span><span>valid = 1</span></div></section>
        <section className="card grayscale-card"><div className="card-header"><div><span className="section-kicker">8-CHANNEL</span><h2>灰度阵列</h2></div><button className="button tertiary" onClick={() => notify('灰度快照已刷新')}>获取快照</button></div><div className="gray-bars">{[68, 76, 46, 28, 32, 58, 81, 72].map((value, index) => <div key={index}><div className="gray-track"><span style={{ height: `${value}%` }} /></div><b>{value * 10}</b><small>G{index + 1}</small></div>)}</div><div className="line-position"><span>识线位置</span><div><i /></div><strong>+12.5%</strong></div></section>
      </div>
      <section className="card bus-card"><div className="card-header"><div><span className="section-kicker">BUS HEALTH</span><h2>总线健康</h2></div><span className="mono">age_ms = 12</span></div><div className="bus-table"><div className="table-head"><span>通道</span><span>仲裁 / 数据位速率</span><span>RX / TX</span><span>丢帧</span><span>状态</span></div>{[['CAN1', '500 kbit/s', '1,284 / 328', '0'], ['CAN2', '500K / 2M · BRS', '24,891 / 12,402', '0']].map((row) => <div className="table-row" key={row[0]}>{row.map((cell) => <span key={cell}>{cell}</span>)}<span className="status-pill green"><i />正常</span></div>)}</div></section>
    </>
  )

  const parameters = () => {
    const filtered = parameterRows.filter((row) => `${row.key} ${row.id}`.toLowerCase().includes(search.toLowerCase()))
    return (
      <>
        {renderHeading(<div className="heading-actions"><button className="button secondary" onClick={() => notify(`${node === 'left' ? '左' : '右'}轮参数快照已导出`)}><Download size={16} />导出快照</button><button className="button primary" onClick={() => notify('草稿已应用到 RAM · 尚未写入 Flash')}><Check size={16} />应用草稿</button></div>)}
        <div className="parameter-layout">
          <aside className="card parameter-sidebar">
            <span className="section-kicker">MOTOR NODES</span><h2>电机节点</h2>
            <button className={`node-button ${node === 'left' ? 'active' : ''}`} onClick={() => setNode('left')}><span className="node-letter">L</span><div><strong>左轮节点</strong><small>ID 02 · CAN 1.6</small></div><CheckCircle2 size={17} /></button>
            <button className={`node-button ${node === 'right' ? 'active' : ''}`} onClick={() => setNode('right')}><span className="node-letter">R</span><div><strong>右轮节点</strong><small>ID 01 · CAN 1.6</small></div><CheckCircle2 size={17} /></button>
            <div className="parameter-groups"><span>参数分组</span>{['输出速度环', '位置控制', '前馈与补偿', '编码器与方向', '节点限制'].map((group, index) => <button className={index === 0 ? 'active' : ''} key={group}>{group}<span>{[18, 24, 12, 9, 8][index]}</span></button>)}</div>
            <div className="node-meta"><div><span>固件版本</span><b>1.6.0</b></div><div><span>Flash 序号</span><b>00042</b></div><div><span>写序号</span><b>00128</b></div></div>
          </aside>
          <section className="card parameter-content">
            <div className="parameter-toolbar"><div><h2>{node === 'left' ? '左轮' : '右轮'} · 输出速度环</h2><p>修改仅进入草稿，应用后写入节点 RAM。</p></div><label className="search-field"><Search size={17} /><input placeholder="搜索参数或 ID" value={search} onChange={(e) => setSearch(e.target.value)} /></label></div>
            <div className="parameter-table"><div className="table-head"><span>参数</span><span>当前值</span><span>单位</span><span>有效范围</span><span>权限</span></div>{filtered.map((row) => <div className="parameter-row" key={row.key}><div><strong>{row.key}</strong><small>{row.id}</small></div><input aria-label={row.key} value={values[row.key]} onChange={(e) => setValues({ ...values, [row.key]: e.target.value })} /><span>{row.unit}</span><span className="mono">{row.range}</span><span className="access-tag">{row.access}</span></div>)}</div>
            <div className="parameter-footer"><span><ShieldCheck size={16} />仅在双轮停稳且节点空闲时应用</span><div><button className="button tertiary" onClick={() => setValues(Object.fromEntries(parameterRows.map((row) => [row.key, row.defaultValue])))}>恢复默认</button><button className="button secondary" onClick={() => notify('当前参数已保存到 Flash（演示）')}><Save size={16} />保存到 Flash</button></div></div>
          </section>
        </div>
      </>
    )
  }

  const capture = () => (
    <>
      {renderHeading(<div className="heading-actions"><button className="button secondary" onClick={exportCsv}><Download size={16} />导出 CSV</button><button className={`button ${recording ? 'stop-record' : 'primary'}`} onClick={() => { setRecording(!recording); notify(recording ? '采集已停止，统计已保存' : '右轮原始反馈采集已开始') }}>{recording ? <Pause size={16} /> : <Radio size={16} />}{recording ? '停止采集' : '开始采集'}</button></div>)}
      <div className="capture-stats"><div><span>采集通道</span><strong>右轮 · 节点 01</strong></div><div><span>有效样本</span><strong>{samples.toLocaleString()}</strong></div><div><span>实际频率</span><strong>100.0 <small>Hz</small></strong></div><div><span>丢弃帧</span><strong>0</strong></div><span className={`record-state ${recording ? 'active' : ''}`}><i />{recording ? '正在记录' : '准备就绪'}</span></div>
      <section className="card capture-chart"><div className="card-header"><div><span className="section-kicker">CANLOG · 0x281</span><h2>节点原始反馈</h2></div><div className="chart-legend"><span><i className="blue" />输出轴速度</span><span><i className="purple" />电机轴速度</span></div></div><TelemetryChart large tick={tick} running target={22} /></section>
      <section className="card terminal-card"><div className="terminal-header"><div><span className="terminal-dots"><i /><i /><i /></span><strong>串口记录</strong><span>原始报文 · 自动保留时间戳</span></div><button onClick={() => setLogs([])}>清空</button></div><div className="terminal-body">{logs.map((log, index) => <div className="log-line" key={`${log.time}-${index}`}><time>{log.time}</time><b className={log.direction.toLowerCase()}>{log.direction}</b><code>{log.text}</code></div>)}{logs.length === 0 && <div className="empty-log">暂无记录</div>}</div></section>
    </>
  )

  const settingsPage = () => (
    <>
      {renderHeading(<div className="about-tags"><span>UART</span><span>CAN FD</span><span>v1.0.0</span></div>)}
      <div className="settings-layout">
        <section className="card settings-card connection-card">
          <div className="card-header"><div><span className="section-kicker">SERIAL</span><h2>设备连接</h2></div><span className="metric-icon blue"><Usb size={20} /></span></div>
          <div className="settings-form">
            <div className="connection-fields"><label><span>串口端口</span><div className="select-like">COM4 · USB-Serial<ChevronDown size={16} /></div></label><label><span>波特率</span><div className="select-like">115200<ChevronDown size={16} /></div></label></div>
            <div className="connection-summary"><span><i className={connected ? 'online' : ''} />{connected ? '演示设备已连接' : '设备已断开'}</span><small>最近握手 12 ms · UART3 · 数据有效</small></div>
            <div className="connection-specs"><div><span>数据位</span><strong>8</strong></div><div><span>校验</span><strong>None</strong></div><div><span>停止位</span><strong>1</strong></div><div><span>流控</span><strong>关闭</strong></div></div>
            <div className="settings-actions"><button className={`button ${connected ? 'secondary' : 'primary'}`} onClick={() => { setConnected(!connected); if (connected) setRunning(false); notify(connected ? '演示设备已断开' : '演示设备连接成功') }}>{connected ? '断开连接' : '连接设备'}</button><button className="button secondary" onClick={() => notify('连接测试通过 · STATE 应答 12 ms')}><Activity size={16} />测试连接</button><button className="button tertiary" onClick={() => notify('已重新扫描 · 发现 COM4')}><RefreshCw size={15} />重新扫描</button></div>
          </div>
        </section>
        <section className="card settings-card preference-card">
          <div className="card-header"><div><span className="section-kicker">GENERAL</span><h2>偏好与安全</h2></div><span className="metric-icon gray"><Settings2 size={20} /></span></div>
          <div className="preference-list">
            <div className="setting-row"><div><strong>自动重新连接</strong><span>连接中断后尝试恢复演示会话</span></div><Switch checked={settings.autoReconnect} onChange={() => setSettings({ ...settings, autoReconnect: !settings.autoReconnect })} label="自动重新连接" /></div>
            <div className="setting-row"><div><strong>减少动态效果</strong><span>降低非必要的界面动画</span></div><Switch checked={settings.reducedMotion} onChange={() => setSettings({ ...settings, reducedMotion: !settings.reducedMotion })} label="减少动态效果" /></div>
            <div className="setting-row"><div><strong>运动二次确认</strong><span>执行高转速动作前显示安全提示</span></div><Switch checked={settings.safeConfirm} onChange={() => setSettings({ ...settings, safeConfirm: !settings.safeConfirm })} label="运动二次确认" /></div>
            <div className="setting-row"><div><strong>日志自动滚动</strong><span>新报文到达时跟随最新记录</span></div><Switch checked={settings.logAutoScroll} onChange={() => setSettings({ ...settings, logAutoScroll: !settings.logAutoScroll })} label="日志自动滚动" /></div>
            <div className="setting-row"><div><strong>采集完成提示</strong><span>记录结束时显示样本与丢帧统计</span></div><Switch checked={settings.captureNotice} onChange={() => setSettings({ ...settings, captureNotice: !settings.captureNotice })} label="采集完成提示" /></div>
          </div>
        </section>
        <section className="card settings-card records-card">
          <div className="card-header"><div><span className="section-kicker">DATA</span><h2>记录与导出</h2></div><span className="metric-icon blue"><Database size={20} /></span></div>
          <div className="record-features">
            <div><span className="record-icon"><Radio size={17} /></span><div><strong>原始串口日志</strong><small>RX / TX、主机时间戳与动作编号</small></div><b>JSONL</b></div>
            <div><span className="record-icon"><Activity size={17} /></span><div><strong>试验采集数据</strong><small>双轮反馈、有效位与丢帧统计</small></div><b>CSV</b></div>
            <div><span className="record-icon"><Save size={17} /></span><div><strong>节点参数快照</strong><small>主控、左轮与右轮独立备份</small></div><b>JSON</b></div>
          </div>
          <div className="settings-actions"><button className="button secondary" onClick={() => setPage('capture')}>管理采集记录</button><button className="button tertiary" onClick={() => notify('参数快照已导出（演示）')}><Download size={15} />导出参数快照</button></div>
        </section>
        <section className="card settings-card safety-card">
          <div className="card-header"><div><span className="section-kicker">SAFETY</span><h2>安全策略</h2></div><span className="status-pill green"><i />基础保护已启用</span></div>
          <div className="policy-list">
            <div><CheckCircle2 size={18} /><p><strong>停车命令优先</strong><span>~ 与 STOP BOTH BRAKE 使用优先队列</span></p></div>
            <div><CheckCircle2 size={18} /><p><strong>数据过期保护</strong><span>失效或超时反馈不参与实时控制</span></p></div>
            <div><CheckCircle2 size={18} /><p><strong>运动归属检查</strong><span>重连后先查询状态，避免重复执行动作</span></p></div>
          </div>
        </section>
      </div>
    </>
  )

  return (
    <div className={`app-shell ${settings.reducedMotion ? 'reduced-motion' : ''}`}>
      <aside className="nav-rail">
        <button className="brand" onClick={() => setPage('overview')} aria-label="整形科技首页"><span className="int-brand-mark">int</span><div><strong>整形科技</strong><small>GUGAPi CONTROL</small></div></button>
        <nav>{navItems.map((item) => { const Icon = item.icon; return <button key={item.key} className={page === item.key ? 'active' : ''} onClick={() => setPage(item.key)} aria-label={item.label}><span><Icon size={21} strokeWidth={page === item.key ? 2.2 : 1.8} /></span><small>{item.label}</small></button> })}</nav>
        <div className="rail-bottom"><button className={page === 'settings' ? 'active' : ''} onClick={() => setPage('settings')} aria-label="系统设置"><span><Settings2 size={21} /></span><small>设置</small></button><div className="rail-version">V1.0</div></div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="device-identity"><span className="device-icon"><Cpu size={18} /></span><div><strong>GUGAPi Dual Drive</strong><small>MSPM0G3519 · 演示工作区</small></div></div>
          <button className={`connection-pill ${connected ? 'connected' : ''}`} onClick={() => setPage('settings')}><i /><div><strong>{connected ? 'COM4 已连接' : '串口未连接'}</strong><small>{connected ? '115200 · 12 ms' : '点击配置连接'}</small></div><ChevronDown size={14} /></button>
          <div className="top-actions"><span className="demo-badge">DEMO</span><button className="emergency-button" onClick={emergencyStop}><CircleStop size={18} /><span>紧急停车</span><kbd>Space</kbd></button></div>
        </header>
        <main className="main-content">
          {page === 'overview' && overview()}
          {page === 'motion' && motion()}
          {page === 'monitor' && monitor()}
          {page === 'parameters' && parameters()}
          {page === 'capture' && capture()}
          {page === 'settings' && settingsPage()}
        </main>
        <footer className="statusbar"><div><span className={connected ? 'online-dot' : 'offline-dot'} />{connected ? '演示链路正常' : '链路已断开'}<span className="status-separator" />TX {logs.filter((log) => log.direction === 'TX').length}<span>RX {logs.filter((log) => log.direction === 'RX').length + 1284}</span></div><div><Clock3 size={13} />最后同步 10:24:{String(18 + (tick % 40)).padStart(2, '0')}<span className="status-separator" />数据仅供界面演示</div></footer>
      </div>
      {toast && <div className="toast" role="status"><span><Check size={15} /></span>{toast}</div>}
      {showIntro && <BootSequence onFinish={() => setShowIntro(false)} reducedMotion={settings.reducedMotion} />}
    </div>
  )
}

export default App
