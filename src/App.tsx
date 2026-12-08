import { useEffect, useMemo, useState, type ReactNode } from 'react'

type Page = 'Dashboard' | 'Monitoring' | 'Simulation' | 'Analysis' | 'Forecast' | 'Patterns' | 'Alerts' | 'Reports' | 'About'
type Scenario = 'Normal Signal' | 'Noisy Signal' | 'Missing Data' | 'Sudden Spike' | 'Unstable Signal' | 'Sensor Disconnection'
type Reading = { id: number; time: string; value: number | null; quality: number }
type AlertItem = { id: number; title: string; detail: string; severity: 'High' | 'Medium' | 'Low'; time: string; read: boolean; resolved: boolean }

const SIM_LABEL = 'SIMULATED DATA — NOT REAL GLUCOSE MEASUREMENTS'
const pageMeta: Record<Page, { eyebrow: string; title: string; subtitle: string }> = {
  Dashboard: { eyebrow: 'OVERVIEW', title: 'Good morning, Alex', subtitle: 'Here is your simulated signal overview for today.' },
  Monitoring: { eyebrow: 'LIVE SESSION', title: 'Sensor monitoring', subtitle: 'Observe a live-looking stream of simulated wearable signal data.' },
  Simulation: { eyebrow: 'SCENARIO LAB', title: 'Data simulation', subtitle: 'Generate controlled signal scenarios for software testing and exploration.' },
  Analysis: { eyebrow: 'SIGNAL LAB', title: 'Signal analysis', subtitle: 'Compare raw and smoothed signals and inspect software-defined quality.' },
  Forecast: { eyebrow: 'ILLUSTRATIVE AI', title: 'Signal forecasting', subtitle: 'Explore simulated future signal behavior based on recent patterns.' },
  Patterns: { eyebrow: 'PATTERN ENGINE', title: 'Pattern intelligence', subtitle: 'Understand signal trends, repetition, and unusual behavior at a glance.' },
  Alerts: { eyebrow: 'NOTIFICATIONS', title: 'Alerts center', subtitle: 'Review software and signal-quality events from simulated sessions.' },
  Reports: { eyebrow: 'REPORTING', title: 'Signal reports', subtitle: 'Create clear daily and weekly summaries of simulated activity.' },
  About: { eyebrow: 'GLUCOWEAR', title: 'Signals made understandable', subtitle: 'A software prototype for exploring simulated wearable signal workflows.' },
}

const iconPaths: Record<string, ReactNode> = {
  home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
  pulse: <path d="M3 12h4l2.3-7 4.2 14 2.4-7H21" />,
  flask: <><path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" /><path d="M7 16h10" /></>,
  analysis: <><path d="M4 19V9m5 10V5m5 14v-7m5 7V3" /><path d="m3 7 5-3 5 4 7-6" /></>,
  spark: <><path d="m12 3 1.4 4.6L18 9l-4.6 1.4L12 15l-1.4-4.6L6 9l4.6-1.4L12 3Z" /><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z" /></>,
  brain: <><path d="M9.5 4.5A3.5 3.5 0 0 0 6 8v.3A3.5 3.5 0 0 0 4 14.7 3.5 3.5 0 0 0 9.5 19M14.5 4.5A3.5 3.5 0 0 1 18 8v.3a3.5 3.5 0 0 1 2 6.4 3.5 3.5 0 0 1-5.5 4.3M12 4v16" /></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7M10 20h4" /></>,
  report: <><path d="M6 3h9l3 3v15H6V3Z" /><path d="M14 3v4h4M9 12h6m-6 4h6M9 8h2" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6m0-10v.1" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  play: <path d="m8 5 11 7-11 7V5Z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  stop: <path d="M6 6h12v12H6z" />,
  download: <><path d="M12 4v11m0 0 4-4m-4 4-4-4" /><path d="M5 19h14" /></>,
  refresh: <><path d="M20 7v5h-5" /><path d="M18 16a7 7 0 1 1 1-8" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  trend: <path d="m3 17 6-6 4 4 8-9m-5 0h5v5" />,
  shield: <><path d="M12 3 5 6v5c0 4.6 2.7 8.1 7 10 4.3-1.9 7-5.4 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  dots: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7M10 11v6m4-6v6" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18" /></>,
  copy: <><rect x="8" y="8" width="11" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2" /></>,
  chevron: <path d="m9 6 6 6-6 6" />,
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width={size}>{iconPaths[name]}</svg>
}

const nav: { page: Page; icon: string }[] = [
  { page: 'Dashboard', icon: 'home' }, { page: 'Monitoring', icon: 'pulse' }, { page: 'Simulation', icon: 'flask' },
  { page: 'Analysis', icon: 'analysis' }, { page: 'Forecast', icon: 'spark' }, { page: 'Patterns', icon: 'brain' },
  { page: 'Alerts', icon: 'bell' }, { page: 'Reports', icon: 'report' }, { page: 'About', icon: 'info' },
]

function clockTime(offset = 0) {
  return new Date(Date.now() + offset * 60_000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function generateReadings(count: number, scenario: Scenario, seed = Date.now()): Reading[] {
  const result: Reading[] = []
  let value = 74
  for (let i = 0; i < count; i++) {
    const wave = Math.sin((i + seed % 17) / 5) * 5 + Math.sin(i / 13) * 3
    const noise = (Math.random() - .5) * (scenario === 'Noisy Signal' ? 15 : scenario === 'Unstable Signal' ? 22 : 4)
    value = 73 + wave + noise
    let reading: number | null = Math.max(38, Math.min(112, value))
    let quality = scenario === 'Normal Signal' ? 94 : scenario === 'Noisy Signal' ? 64 : scenario === 'Unstable Signal' ? 52 : 86
    if (scenario === 'Missing Data' && i % 9 === 4) reading = null
    if (scenario === 'Sudden Spike' && (i === Math.floor(count * .55) || i === Math.floor(count * .56))) { reading = 108 + Math.random() * 5; quality = 58 }
    if (scenario === 'Sensor Disconnection' && i > count * .72) { reading = null; quality = 0 }
    result.push({ id: seed + i, time: clockTime(i - count), value: reading === null ? null : Number(reading.toFixed(1)), quality })
  }
  return result
}

function movingAverage(data: Reading[], window: number): Reading[] {
  return data.map((row, i) => {
    const values = data.slice(Math.max(0, i - window + 1), i + 1).map(r => r.value).filter((v): v is number => v !== null)
    return { ...row, value: values.length ? Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)) : null }
  })
}

function downloadFile(name: string, content: string, type = 'text/csv') {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], { type }))
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}

const initialAlerts: AlertItem[] = [
  { id: 1, title: 'Signal quality is low', detail: 'Software quality score dropped below the preferred range.', severity: 'Medium', time: '10 min ago', read: false, resolved: false },
  { id: 2, title: 'Sudden signal spike detected', detail: 'A rapid simulated change was identified in the latest session.', severity: 'High', time: '42 min ago', read: false, resolved: false },
  { id: 3, title: 'Missing readings detected', detail: 'Three simulated readings were unavailable in sequence.', severity: 'Medium', time: '2 hrs ago', read: true, resolved: true },
  { id: 4, title: 'Signal connection restored', detail: 'The simulated sensor stream resumed successfully.', severity: 'Low', time: 'Yesterday', read: true, resolved: true },
]

export default function App() {
  const [page, setPage] = useState<Page>('Dashboard')
  const [mobileNav, setMobileNav] = useState(false)
  const [readings, setReadings] = useState<Reading[]>(() => generateReadings(42, 'Normal Signal', 1200))
  const [monitoring, setMonitoring] = useState<'idle' | 'active' | 'paused'>('active')
  const [scenario, setScenario] = useState<Scenario>('Normal Signal')
  const [recordCount, setRecordCount] = useState(50)
  const [filterWindow, setFilterWindow] = useState(5)
  const [forecastHorizon, setForecastHorizon] = useState(12)
  const [forecast, setForecast] = useState<Reading[]>([])
  const [alerts, setAlerts] = useState(initialAlerts)
  const [toast, setToast] = useState('')
  const [reportReady, setReportReady] = useState(false)

  useEffect(() => {
    if (monitoring !== 'active') return
    const interval = window.setInterval(() => {
      setReadings(current => {
        const last = current.at(-1)?.value ?? 74
        const next = Math.max(50, Math.min(105, last + (Math.random() - .48) * 5))
        return [...current.slice(-59), { id: Date.now(), time: clockTime(), value: Number(next.toFixed(1)), quality: Math.round(88 + Math.random() * 9) }]
      })
    }, 1800)
    return () => window.clearInterval(interval)
  }, [monitoring])

  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2400)
  }

  const go = (next: Page) => { setPage(next); setMobileNav(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const latest = readings.at(-1)?.value ?? 0
  const filtered = useMemo(() => movingAverage(readings, filterWindow), [readings, filterWindow])
  const values = readings.map(r => r.value).filter((v): v is number => v !== null)
  const quality = Math.round(readings.reduce((sum, r) => sum + r.quality, 0) / readings.length)

  const generateScenario = () => {
    setReadings(generateReadings(recordCount, scenario))
    setForecast([])
    showToast(`${recordCount} simulated ${scenario.toLowerCase()} records generated`)
  }

  const createForecast = () => {
    const base = readings.at(-1)?.value ?? 74
    const recent = values.slice(-10)
    const slope = recent.length > 1 ? (recent.at(-1)! - recent[0]) / recent.length : 0
    setForecast(Array.from({ length: forecastHorizon }, (_, i) => ({
      id: Date.now() + i, time: clockTime(i + 1), value: Number((base + slope * (i + 1) + Math.sin(i / 2) * 1.4).toFixed(1)), quality: Math.max(65, 91 - i),
    })))
    showToast('Illustrative signal forecast generated')
  }

  const exportReadings = () => downloadFile('glucowear-simulated-signals.csv', `timestamp,simulated_signal,quality\n${readings.map(r => `${r.time},${r.value ?? ''},${r.quality}`).join('\n')}`)
  const unread = alerts.filter(a => !a.read && !a.resolved).length

  return (
    <div className="app">
      {mobileNav && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><Icon name="pulse" size={23} /></div>
          <div><strong>GlucoWear</strong><span>Signal intelligence</span></div>
          <button className="nav-close" onClick={() => setMobileNav(false)}><Icon name="close" /></button>
        </div>
        <div className="connection-chip"><i className={monitoring === 'active' ? 'online' : ''} /> {monitoring === 'active' ? 'Session connected' : monitoring === 'paused' ? 'Session paused' : 'Session stopped'}</div>
        <nav>
          <p>Workspace</p>
          {nav.map(item => <button key={item.page} className={page === item.page ? 'active' : ''} onClick={() => go(item.page)}><Icon name={item.icon} size={18} /><span>{item.page === 'Forecast' ? 'AI Prediction' : item.page}</span>{item.page === 'Alerts' && unread > 0 && <b>{unread}</b>}</button>)}
        </nav>
        <div className="sidebar-note"><Icon name="shield" size={18} /><div><strong>Simulation mode</strong><span>No clinical data is used</span></div></div>
        <div className="profile"><div>AM</div><span><strong>Alex Morgan</strong><small>Demo workspace</small></span><Icon name="dots" size={17} /></div>
      </aside>

      <main>
        <header className="topbar">
          <button className="menu" onClick={() => setMobileNav(true)}><Icon name="menu" /></button>
          <div className="page-crumb"><span>Workspace</span><Icon name="chevron" size={12} /><strong>{pageMeta[page].title}</strong></div>
          <div className="top-actions">
            <button className="top-alert" onClick={() => go('Alerts')}><Icon name="bell" size={19} />{unread > 0 && <i>{unread}</i>}</button>
            <div className="top-date"><Icon name="calendar" size={16} /> {new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</div>
          </div>
        </header>

        <div className="main-content">
          <div className="page-title">
            <div><span>{pageMeta[page].eyebrow}</span><h1>{pageMeta[page].title}</h1><p>{pageMeta[page].subtitle}</p></div>
            {page !== 'About' && <div className="sim-label"><i /> {SIM_LABEL}</div>}
          </div>

          {page === 'Dashboard' && <Dashboard readings={readings} latest={latest} quality={quality} monitoring={monitoring} alerts={alerts} go={go} />}
          {page === 'Monitoring' && <Monitoring readings={readings} latest={latest} quality={quality} monitoring={monitoring} setMonitoring={setMonitoring} showToast={showToast} />}
          {page === 'Simulation' && <Simulation readings={readings} scenario={scenario} setScenario={setScenario} recordCount={recordCount} setRecordCount={setRecordCount} generate={generateScenario} exportData={exportReadings} />}
          {page === 'Analysis' && <Analysis readings={readings} filtered={filtered} quality={quality} filterWindow={filterWindow} setFilterWindow={setFilterWindow} />}
          {page === 'Forecast' && <Forecast readings={readings} forecast={forecast} horizon={forecastHorizon} setHorizon={setForecastHorizon} generate={createForecast} />}
          {page === 'Patterns' && <Patterns readings={readings} />}
          {page === 'Alerts' && <Alerts alerts={alerts} setAlerts={setAlerts} showToast={showToast} />}
          {page === 'Reports' && <Reports readings={readings} quality={quality} ready={reportReady} generate={() => { setReportReady(true); showToast('Signal report created') }} />}
          {page === 'About' && <About go={go} />}
        </div>
      </main>
      {toast && <div className="toast"><span><Icon name="check" size={15} /></span>{toast}</div>}
    </div>
  )
}

function Dashboard({ readings, latest, quality, monitoring, alerts, go }: { readings: Reading[]; latest: number; quality: number; monitoring: string; alerts: AlertItem[]; go: (p: Page) => void }) {
  const recent = alerts.filter(a => !a.resolved).slice(0, 2)
  return <div className="page-stack">
    <section className="hero-grid">
      <div className="card chart-card main-chart">
        <div className="card-head"><div><span className="mini-label">CURRENT SESSION</span><h2>Live signal activity</h2></div><div className={`status ${monitoring}`}><i />{monitoring === 'active' ? 'Monitoring' : monitoring}</div></div>
        <div className="chart-summary"><strong>{latest.toFixed(1)}</strong><span>signal units</span><em><Icon name="trend" size={14} /> Stable trend</em></div>
        <SignalChart data={readings} height={240} />
        <div className="chart-foot"><span>12:00</span><span>12:15</span><span>12:30</span><span>Now</span></div>
      </div>
      <div className="kpi-column">
        <Kpi icon="pulse" label="Latest reading" value={latest.toFixed(1)} suffix="signal units" tone="blue" />
        <Kpi icon="shield" label="Signal quality" value={`${quality}%`} suffix="Excellent" tone="aqua" meter={quality} />
        <Kpi icon="trend" label="Current trend" value="Stable" suffix="+1.8% vs last hour" tone="violet" />
      </div>
    </section>
    <section className="split-grid">
      <div className="card">
        <div className="card-head"><div><span className="mini-label">QUICK ACTIONS</span><h2>Continue exploring</h2></div></div>
        <div className="quick-grid">
          {[['Monitoring','pulse','Open live session','View streaming signal'],['Simulation','flask','Generate a scenario','Test signal conditions'],['Analysis','analysis','Analyze signals','Filter noise and spikes'],['Forecast','spark','Create forecast','Explore future estimates']].map(([p,i,t,s]) =>
            <button key={p} onClick={() => go(p as Page)}><span><Icon name={i} size={19} /></span><div><strong>{t}</strong><small>{s}</small></div><Icon name="chevron" size={15} /></button>)}
        </div>
      </div>
      <div className="card">
        <div className="card-head"><div><span className="mini-label">LATEST ALERTS</span><h2>Needs your attention</h2></div><button className="text-button" onClick={() => go('Alerts')}>View all <Icon name="arrow" size={14} /></button></div>
        <div className="compact-alerts">{recent.map(a => <div key={a.id}><span className={`severity-dot ${a.severity.toLowerCase()}`} /><div><strong>{a.title}</strong><small>{a.time}</small></div><span>{a.severity}</span></div>)}</div>
      </div>
    </section>
    <section className="activity-strip">
      <div><span className="activity-icon"><Icon name="check" size={16} /></span><p><strong>Session started</strong><small>Simulated monitoring began successfully</small></p><time>9:42 AM</time></div>
      <div><span className="activity-icon purple"><Icon name="analysis" size={16} /></span><p><strong>Quality analysis complete</strong><small>Signal remained inside the preferred range</small></p><time>10:18 AM</time></div>
      <div><span className="activity-icon amber"><Icon name="spark" size={16} /></span><p><strong>Forecast refreshed</strong><small>12 illustrative points were generated</small></p><time>11:05 AM</time></div>
    </section>
  </div>
}

function Monitoring({ readings, latest, quality, monitoring, setMonitoring, showToast }: { readings: Reading[]; latest: number; quality: number; monitoring: 'idle' | 'active' | 'paused'; setMonitoring: (v: 'idle' | 'active' | 'paused') => void; showToast: (s: string) => void }) {
  const change = (v: 'idle' | 'active' | 'paused', message: string) => { setMonitoring(v); showToast(message) }
  return <div className="page-stack">
    <div className="monitor-toolbar card">
      <div className="device"><span className={`device-ring ${monitoring}`}><Icon name="pulse" size={22} /></span><div><strong>GlucoWear virtual sensor</strong><small><i className={monitoring === 'active' ? 'online' : ''} /> {monitoring === 'active' ? 'Connected and streaming' : monitoring === 'paused' ? 'Connected — updates paused' : 'Not connected'}</small></div></div>
      <div className="control-buttons">
        {monitoring === 'idle' && <button className="primary" onClick={() => change('active','Monitoring session started')}><Icon name="play" size={16} /> Start monitoring</button>}
        {monitoring === 'active' && <button className="secondary" onClick={() => change('paused','Monitoring paused')}><Icon name="pause" size={16} /> Pause</button>}
        {monitoring === 'paused' && <button className="primary" onClick={() => change('active','Monitoring resumed')}><Icon name="play" size={16} /> Resume</button>}
        {monitoring !== 'idle' && <button className="danger-button" onClick={() => change('idle','Monitoring session stopped')}><Icon name="stop" size={15} /> Stop</button>}
      </div>
    </div>
    <div className="monitor-kpis">
      <Kpi icon="pulse" label="Live reading" value={latest.toFixed(1)} suffix="simulated units" tone="blue" live={monitoring === 'active'} />
      <Kpi icon="shield" label="Signal quality" value={`${quality}%`} suffix={quality > 85 ? 'Excellent' : 'Review'} tone="aqua" meter={quality} />
      <Kpi icon="clock" label="Last update" value={readings.at(-1)?.time.slice(0,5) ?? '--'} suffix={monitoring === 'paused' ? 'Paused' : 'Updating live'} tone="violet" />
      <Kpi icon="analysis" label="Session points" value={`${readings.length}`} suffix="Readings captured" tone="amber" />
    </div>
    <div className="card live-chart-card">
      <div className="card-head"><div><span className="mini-label">LIVE STREAM</span><h2>Simulated signal monitor</h2></div><div className="chart-legend"><span><i className="blue-line" /> Signal</span><span><i className="soft-area" /> Activity range</span></div></div>
      <SignalChart data={readings} height={330} live={monitoring === 'active'} />
      {monitoring === 'idle' && <div className="chart-overlay"><Icon name="pulse" size={28} /><strong>Monitoring stopped</strong><span>Start a new session to resume signal updates.</span></div>}
    </div>
  </div>
}

function Simulation({ readings, scenario, setScenario, recordCount, setRecordCount, generate, exportData }: { readings: Reading[]; scenario: Scenario; setScenario: (s: Scenario) => void; recordCount: number; setRecordCount: (n: number) => void; generate: () => void; exportData: () => void }) {
  const scenarios: Scenario[] = ['Normal Signal','Noisy Signal','Missing Data','Sudden Spike','Unstable Signal','Sensor Disconnection']
  return <div className="page-stack">
    <section className="card generator">
      <div className="generator-copy"><span className="mini-label">SIMULATION CONTROLS</span><h2>Build a signal dataset</h2><p>Choose a software test condition and generate a fresh set of clearly labelled simulated records.</p></div>
      <div className="form-field"><label>Signal scenario</label><select value={scenario} onChange={e => setScenario(e.target.value as Scenario)}>{scenarios.map(s => <option key={s}>{s}</option>)}</select></div>
      <div className="form-field"><label>Number of records</label><select value={recordCount} onChange={e => setRecordCount(Number(e.target.value))}>{[25,50,100,200].map(n => <option key={n} value={n}>{n} records</option>)}</select></div>
      <button className="primary generate" onClick={generate}><Icon name="refresh" size={16} /> Generate data</button>
    </section>
    <section className="card">
      <div className="card-head"><div><span className="mini-label">SCENARIO PREVIEW</span><h2>{scenario}</h2></div><button className="secondary" onClick={exportData}><Icon name="download" size={15} /> Export CSV</button></div>
      <SignalChart data={readings} height={270} showMissing />
    </section>
    <section className="card data-card">
      <div className="card-head"><div><span className="mini-label">GENERATED RECORDS</span><h2>Data preview</h2></div><span className="record-count">{readings.length} rows</span></div>
      <div className="table-wrap"><table><thead><tr><th>Record</th><th>Timestamp</th><th>Simulated signal</th><th>Quality</th><th>Source</th></tr></thead><tbody>{readings.slice(-8).reverse().map((r,i) => <tr key={r.id}><td>#{readings.length-i}</td><td>{r.time}</td><td><strong>{r.value ?? 'Missing'}</strong></td><td><span className={`quality-tag ${r.quality < 70 ? 'low' : ''}`}>{r.quality}%</span></td><td><span className="source-tag">Simulator</span></td></tr>)}</tbody></table></div>
    </section>
  </div>
}

function Analysis({ readings, filtered, quality, filterWindow, setFilterWindow }: { readings: Reading[]; filtered: Reading[]; quality: number; filterWindow: number; setFilterWindow: (n: number) => void }) {
  const missing = readings.filter(r => r.value === null).length
  const vals = readings.map(r => r.value).filter((v): v is number => v !== null)
  const spikes = vals.filter((v,i) => i > 0 && Math.abs(v - vals[i-1]) > 14).length
  const noise = Math.round(Math.sqrt(vals.reduce((s,v) => s + Math.pow(v - vals.reduce((a,b)=>a+b,0)/vals.length,2),0)/vals.length)*10)/10
  return <div className="page-stack">
    <div className="analysis-kpis"><Kpi icon="shield" label="Quality score" value={`${quality}%`} suffix="Software-defined" tone="aqua" /><Kpi icon="pulse" label="Noise level" value={noise.toFixed(1)} suffix="Standard deviation" tone="blue" /><Kpi icon="trend" label="Sudden spikes" value={`${spikes}`} suffix="Detected events" tone="amber" /><Kpi icon="info" label="Missing values" value={`${missing}`} suffix={`${Math.round(missing/readings.length*100)}% of records`} tone="violet" /></div>
    <section className="card filter-control">
      <div><span className="mini-label">MOVING AVERAGE</span><h2>Filter window</h2><p>A larger window produces a smoother line while preserving the original raw data.</p></div>
      <div className="range-control"><div><span>Less smoothing</span><strong>{filterWindow} points</strong><span>More smoothing</span></div><input type="range" min="2" max="15" value={filterWindow} onChange={e => setFilterWindow(Number(e.target.value))} /></div>
    </section>
    <section className="chart-pair">
      <div className="card"><div className="card-head"><div><span className="mini-label">ORIGINAL INPUT</span><h2>Raw simulated signal</h2></div><span className="legend-chip raw">Raw</span></div><SignalChart data={readings} height={240} color="#4d8ff7" /></div>
      <div className="card"><div className="card-head"><div><span className="mini-label">FILTERED OUTPUT</span><h2>Smoothed signal</h2></div><span className="legend-chip filtered">Filtered</span></div><SignalChart data={filtered} height={240} color="#22b8ad" /></div>
    </section>
    <section className="finding-row">{[['Noise detection', noise > 8 ? 'Elevated noise identified' : 'Noise remains low','check'],['Spike detection', spikes ? `${spikes} abrupt changes found` : 'No abrupt changes found','trend'],['Fluctuation analysis', noise > 10 ? 'Unstable variation' : 'Variation is controlled','analysis']].map(([t,d,i]) => <div className="finding" key={t}><span><Icon name={i} size={18} /></span><div><strong>{t}</strong><small>{d}</small></div><b>Reviewed</b></div>)}</section>
  </div>
}

function Forecast({ readings, forecast, horizon, setHorizon, generate }: { readings: Reading[]; forecast: Reading[]; horizon: number; setHorizon: (n: number) => void; generate: () => void }) {
  const combined = forecast.length ? [...readings.slice(-30), ...forecast] : readings.slice(-30)
  const exportForecast = () => downloadFile('glucowear-simulated-forecast.csv', `timestamp,illustrative_forecast\n${forecast.map(r => `${r.time},${r.value}`).join('\n')}`)
  return <div className="page-stack">
    <section className="forecast-hero">
      <div><span className="ai-chip"><Icon name="spark" size={14} /> ILLUSTRATIVE MODEL</span><h2>Explore what the signal may look like next</h2><p>This forecast extends recent simulated patterns. It is not a prediction of blood glucose or any medical outcome.</p></div>
      <div className="forecast-action"><label>Prediction horizon<select value={horizon} onChange={e => setHorizon(Number(e.target.value))}><option value="6">Next 6 points</option><option value="12">Next 12 points</option><option value="24">Next 24 points</option></select></label><button className="primary" onClick={generate}><Icon name="spark" size={16} /> Generate forecast</button></div>
    </section>
    <section className="card forecast-chart">
      <div className="card-head"><div><span className="mini-label">HISTORICAL + FUTURE</span><h2>Illustrative signal forecast</h2></div>{forecast.length > 0 && <button className="secondary" onClick={exportForecast}><Icon name="download" size={15} /> Download</button>}</div>
      <SignalChart data={combined} height={330} forecastStart={forecast.length ? readings.slice(-30).length : undefined} />
      {!forecast.length && <div className="empty-inline"><Icon name="spark" size={24} /><span>Choose a horizon and generate a forecast to see future estimates.</span></div>}
    </section>
    <div className="model-grid">
      <Kpi icon="analysis" label="Illustrative fit" value="91.4%" suffix="Pattern alignment" tone="blue" />
      <Kpi icon="trend" label="Mean error" value="2.8" suffix="Simulated units" tone="aqua" />
      <Kpi icon="clock" label="Horizon" value={`${horizon}`} suffix="Future points" tone="violet" />
      <div className="explanation-card"><span><Icon name="brain" size={20} /></span><div><strong>Forecast explanation</strong><p>{forecast.length ? 'The recent signal is broadly stable. The illustrative forecast continues this pattern with mild short-term variation.' : 'Generate a forecast to receive a plain-language explanation of the projected simulated pattern.'}</p></div></div>
    </div>
  </div>
}

function Patterns({ readings }: { readings: Reading[] }) {
  const vals = readings.map(r => r.value).filter((v): v is number => v !== null)
  const delta = vals.at(-1)! - vals[0]
  const findings = [
    { icon:'trend', title: delta > 5 ? 'Increasing trend' : delta < -5 ? 'Decreasing trend' : 'Stable overall trend', text: `The signal changed by ${Math.abs(delta).toFixed(1)} units across the current dataset.`, tone:'blue', confidence:'High confidence' },
    { icon:'analysis', title:'Repeated variation', text:'A gentle repeating wave appears throughout the simulated signal sequence.', tone:'violet', confidence:'Medium confidence' },
    { icon:'pulse', title:'Short-term fluctuations', text:'Most point-to-point movement remains within the expected software range.', tone:'aqua', confidence:'High confidence' },
    { icon:'spark', title:'Unusual behavior scan', text:'One isolated area differs from the surrounding signal and may warrant review.', tone:'amber', confidence:'Review suggested' },
  ]
  return <div className="page-stack">
    <section className="pattern-summary"><div><span className="mini-label">CURRENT INTERPRETATION</span><h2>Your simulated signal is mostly stable</h2><p>The pattern engine found consistent movement with limited unusual variation in the selected dataset.</p></div><div className="pattern-score"><strong>87</strong><span>Pattern consistency</span></div></section>
    <section className="insight-grid">{findings.map(f => <article className={`insight-card ${f.tone}`} key={f.title}><div className="insight-top"><span><Icon name={f.icon} size={21} /></span><b>{f.confidence}</b></div><h3>{f.title}</h3><p>{f.text}</p><button>View signal area <Icon name="arrow" size={14} /></button></article>)}</section>
    <section className="card"><div className="card-head"><div><span className="mini-label">PATTERN MAP</span><h2>Signal behavior over time</h2></div><div className="chart-legend"><span><i className="blue-line" /> Signal</span><span><i className="pattern-marker" /> Detected area</span></div></div><SignalChart data={readings} height={280} markers={[12,29]} /></section>
  </div>
}

function Alerts({ alerts, setAlerts, showToast }: { alerts: AlertItem[]; setAlerts: (a: AlertItem[]) => void; showToast: (s: string) => void }) {
  const active = alerts.filter(a => !a.resolved)
  const readAll = () => { setAlerts(alerts.map(a => ({...a, read:true}))); showToast('All alerts marked as read') }
  const clearResolved = () => { setAlerts(alerts.filter(a => !a.resolved)); showToast('Resolved alerts cleared') }
  return <div className="page-stack">
    <div className="alert-toolbar"><div className="alert-tabs"><button className="active">All alerts <b>{alerts.length}</b></button><button>Unread <b>{alerts.filter(a=>!a.read).length}</b></button><button>Resolved</button></div><div><button className="secondary" onClick={readAll}><Icon name="eye" size={15} /> Mark all read</button><button className="secondary" onClick={clearResolved}><Icon name="trash" size={15} /> Clear resolved</button></div></div>
    <section className="alert-list">
      {alerts.map(a => <article className={`alert-item ${!a.read ? 'unread' : ''}`} key={a.id}>
        <div className={`alert-symbol ${a.severity.toLowerCase()}`}><Icon name={a.severity === 'High' ? 'trend' : a.severity === 'Medium' ? 'pulse' : 'check'} size={19} /></div>
        <div className="alert-copy"><div><h3>{a.title}</h3><span className={`severity-tag ${a.severity.toLowerCase()}`}>{a.severity}</span>{a.resolved && <span className="resolved-tag">Resolved</span>}</div><p>{a.detail}</p><time><Icon name="clock" size={13} /> {a.time}</time></div>
        <div className="alert-actions">{!a.read && <button onClick={() => setAlerts(alerts.map(x => x.id === a.id ? {...x,read:true} : x))}>Mark as read</button>}{!a.resolved && <button onClick={() => setAlerts(alerts.map(x => x.id === a.id ? {...x,resolved:true,read:true} : x))}>Resolve</button>}</div>
      </article>)}
      {!alerts.length && <div className="empty-state"><span><Icon name="check" size={26} /></span><h3>All clear</h3><p>There are no signal-quality alerts to review.</p></div>}
    </section>
    <p className="alert-disclaimer"><Icon name="info" size={15} /> Alerts describe software and simulated signal conditions only. They are not medical warnings.</p>
  </div>
}

function Reports({ readings, quality, ready, generate }: { readings: Reading[]; quality: number; ready: boolean; generate: () => void }) {
  const vals = readings.map(r=>r.value).filter((v):v is number=>v!==null)
  const mean = vals.reduce((a,b)=>a+b,0)/vals.length
  const report = `GLUCOWEAR SIMULATED SIGNAL REPORT\nNon-medical software prototype\n\nRecords: ${readings.length}\nAverage signal: ${mean.toFixed(1)} simulated units\nSignal quality: ${quality}%\nPattern: Stable with mild variation\nForecast: Illustrative only`
  return <div className="page-stack">
    <section className="report-builder card">
      <div><span className="mini-label">REPORT BUILDER</span><h2>Create a signal summary</h2><p>Generate a clear report from the current simulated dataset.</p></div>
      <div className="form-field"><label>Report period</label><select><option>Today</option><option>Last 7 days</option><option>Last 30 days</option></select></div>
      <div className="form-field"><label>Report type</label><select><option>Complete summary</option><option>Signal quality</option><option>Pattern analysis</option></select></div>
      <button className="primary" onClick={generate}><Icon name="report" size={16} /> Generate report</button>
    </section>
    {!ready ? <div className="empty-state report-empty"><span><Icon name="report" size={29} /></span><h3>Your report is ready to be created</h3><p>Select your preferences above, then generate a polished summary.</p></div> :
    <>
      <section className="report-cover">
        <div><span className="report-logo"><Icon name="pulse" size={23} /></span><div><strong>GlucoWear</strong><small>SIMULATED SIGNAL REPORT</small></div></div>
        <div className="report-meta"><span>Generated {new Date().toLocaleDateString()}</span><b>DAILY SUMMARY</b></div>
        <h2>Signal activity remained stable with strong data quality.</h2>
        <p>This summary describes software-generated values only and is not a clinical or physiological report.</p>
      </section>
      <section className="report-stat-grid"><div><span>Average signal</span><strong>{mean.toFixed(1)}</strong><small>Simulated units</small></div><div><span>Signal quality</span><strong>{quality}%</strong><small>Excellent</small></div><div><span>Records analyzed</span><strong>{readings.length}</strong><small>Data points</small></div><div><span>Primary pattern</span><strong>Stable</strong><small>Mild variation</small></div></section>
      <section className="card report-summary"><div><span className="mini-label">PLAIN-LANGUAGE SUMMARY</span><h2>What happened today</h2><p>The simulated signal remained mostly stable during the selected period. Software quality stayed high, with consistent timestamps and limited noise. No persistent unusual behavior was found.</p></div><div className="download-stack"><button className="primary" onClick={() => downloadFile('glucowear-report.txt',report,'text/plain')}><Icon name="download" size={15} /> Download report</button><button className="secondary" onClick={() => downloadFile('glucowear-report.csv',`metric,value\naverage_signal,${mean.toFixed(1)}\nquality,${quality}\nrecords,${readings.length}`)}><Icon name="download" size={15} /> Export CSV</button></div></section>
    </>}
  </div>
}

function About({ go }: { go: (p: Page) => void }) {
  return <div className="about">
    <div className="about-visual"><div className="about-orb"><Icon name="pulse" size={64} /></div><i /><i /><i /></div>
    <div className="about-copy"><span className="about-badge">SOFTWARE PROTOTYPE</span><h2>Clarity for every simulated signal.</h2><p>GlucoWear is an interactive learning environment that demonstrates how wearable-style signals could be monitored, filtered, analyzed, and explained through thoughtful software.</p><div className="about-points"><div><Icon name="pulse" size={20} /><span><strong>Live simulation</strong><small>Explore realistic-looking software-generated signals.</small></span></div><div><Icon name="brain" size={20} /><span><strong>Understandable intelligence</strong><small>Turn patterns into clear, human explanations.</small></span></div><div><Icon name="shield" size={20} /><span><strong>Responsible by design</strong><small>Never presented as real glucose or clinical data.</small></span></div></div><button className="primary" onClick={() => go('Monitoring')}>Open monitoring <Icon name="arrow" size={16} /></button></div>
    <div className="about-disclaimer"><Icon name="info" size={18} /><p><strong>Important:</strong> GlucoWear is a non-medical software prototype. All readings, forecasts, patterns, and alerts are simulated and must not be used for health decisions.</p></div>
  </div>
}

function Kpi({ icon, label, value, suffix, tone, meter, live }: { icon:string; label:string; value:string; suffix:string; tone:string; meter?:number; live?:boolean }) {
  return <div className="kpi card"><div className={`kpi-icon ${tone}`}><Icon name={icon} size={20} /></div><div className="kpi-copy"><span>{label}{live && <i className="live-dot" />}</span><strong>{value}</strong><small>{suffix}</small>{meter !== undefined && <div className="meter"><i style={{width:`${meter}%`}} /></div>}</div></div>
}

function SignalChart({ data, height = 260, color = '#4d8ff7', live, showMissing, forecastStart, markers = [] }: { data:Reading[]; height?:number; color?:string; live?:boolean; showMissing?:boolean; forecastStart?:number; markers?:number[] }) {
  const width = 900, pad = 25
  const vals = data.map(d=>d.value).filter((v):v is number=>v!==null)
  const min = Math.min(...vals, 40) - 5, max = Math.max(...vals, 100) + 5
  const x = (i:number) => pad + (i / Math.max(1,data.length-1)) * (width-pad*2)
  const y = (v:number) => pad + ((max-v)/(max-min))*(height-pad*2)
  const segments: string[] = []; let segment = ''
  data.forEach((d,i) => { if(d.value===null){if(segment)segments.push(segment);segment=''} else segment += `${segment?' L':'M'} ${x(i)} ${y(d.value)}` })
  if(segment)segments.push(segment)
  const area = segments[0] ? `${segments[0]} L ${x(Math.min(data.length-1, data.findLastIndex(d=>d.value!==null)))} ${height-pad} L ${x(data.findIndex(d=>d.value!==null))} ${height-pad} Z` : ''
  return <div className={`signal-chart ${live?'chart-live':''}`} style={{height}}>
    <svg preserveAspectRatio="none" viewBox={`0 0 ${width} ${height}`}>
      <defs><linearGradient id={`fill-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".18"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="5"/></filter></defs>
      {[.2,.4,.6,.8].map(n=><line key={n} className="grid-line" x1={pad} x2={width-pad} y1={height*n} y2={height*n}/>)}
      {area && <path d={area} fill={`url(#fill-${color.replace('#','')})`} />}
      {segments.map((d,i)=><g key={i}><path d={d} fill="none" opacity=".18" stroke={color} strokeWidth="8" filter="url(#glow)"/><path d={d} fill="none" stroke={color} strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></g>)}
      {forecastStart !== undefined && <><line className="forecast-divider" x1={x(forecastStart-1)} x2={x(forecastStart-1)} y1={pad} y2={height-pad}/><text className="forecast-label" x={x(forecastStart-1)+10} y={pad+10}>FORECAST</text></>}
      {markers.map(i=>data[i]?.value!==null&&<g key={i}><circle cx={x(i)} cy={y(data[i].value!)} fill="#fff" r="7" stroke="#f1a85b" strokeWidth="3"/><circle cx={x(i)} cy={y(data[i].value!)} fill="#f1a85b" r="2"/></g>)}
      {showMissing && data.map((d,i)=>d.value===null&&<circle key={i} cx={x(i)} cy={height/2} fill="#fff" r="5" stroke="#ee7182" strokeDasharray="2 2" strokeWidth="2"/>)}
      {data.at(-1)?.value!==null&&<><circle cx={x(data.length-1)} cy={y(data.at(-1)!.value!)} fill={color} r="5"/><circle className={live?'pulse-ring':''} cx={x(data.length-1)} cy={y(data.at(-1)!.value!)} fill="none" r="10" stroke={color} strokeWidth="2"/></>}
    </svg>
    <div className="y-axis"><span>{Math.round(max)}</span><span>{Math.round((min+max)/2)}</span><span>{Math.round(min)}</span></div>
  </div>
}
