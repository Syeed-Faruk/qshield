import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import { Chart as C, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
import { Bar } from 'react-chartjs-2'
import Visuals from './Visuals.jsx'
import Landing from './Landing.jsx'
import Learn from './Learn.jsx'
import './index.css'
C.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const PAGES = { dashboard: 'Dashboard', alice: 'Alice', bob: 'Bob', eve: 'Eve', qber: 'QBER' }
const Chart = ({ title, labels, data }) => <div className="panel"><h2 className="mb-2">{title}</h2>
  <Bar data={{ labels, datasets: [{ label: title, data, backgroundColor: ['#22d3ee', '#a855f7', '#3b82f6'] }] }} options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} /></div>
const Table = ({ head, rows }) => <section className="panel max-h-96 overflow-auto"><table className="w-full text-center text-sm">
  <thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
  <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody></table></section>
const Stats = ({ items }) => <section className="grid grid-cols-2 gap-3 md:grid-cols-4">{items.map(([k, v]) => <div key={k} className="panel"><p className="text-sm">{k}</p><p className="text-2xl text-cyan-300">{v}</p></div>)}</section>

function App({ page }) {
  const [cfg, setCfg] = useState({ n: 100, eve: false, intercept: 1, sample: 0.5, warn: 5, critical: 11 })
  const [res, setRes] = useState(null), [cmp, setCmp] = useState(null), [hist, setHist] = useState([])
  const [check, setCheck] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const fail = e => setErr(e.response?.data?.detail?.[0]?.msg || e.response?.data?.detail || 'Request failed. Check that the backend is running on port 8000.')
  const load = () => axios.get('/api/simulation/history').then(r => setHist(r.data)).catch(fail)
  useEffect(() => { load() }, [])
  const reset = () => { setRes(null); setCmp(null); setCheck(null); setErr('') }

  async function go(path) {
    setBusy(true); reset()
    try {
      const { data } = await axios.post('/api/simulation/' + path, cfg)
      if (path === 'compare') { setCmp(data); setRes(data.attacked) } else setRes(data)
      await load()
    } catch (e) { fail(e) }
    setBusy(false)
  }
  const s = res?.stats, rows = res?.rows || []
  const sampled = rows.filter(r => r.sampled), wrong = sampled.filter(r => r.a_bit !== r.b_bit)
  const recheck = () => axios.post('/api/simulation/qber', { alice: sampled.map(r => r.a_bit), bob: sampled.map(r => r.b_bit), warn: cfg.warn, critical: cfg.critical })
    .then(r => { setCheck(r.data); setErr('') }).catch(fail)
  const num = (k, label, props) => <label className="text-sm">{label}
    <input type="number" {...props} value={cfg[k]} onChange={e => setCfg({ ...cfg, [k]: +e.target.value })} className="block w-24 rounded bg-black/40 p-2" /></label>
  const scored = hist.filter(h => h.qber != null), recent = hist.slice(0, 20).reverse()
  const need = <p className="panel">No simulation yet. Use “Generate and send” to create one.</p>
  const qber = check ? check.qber : s?.qber
  const avg = list => list.length ? (list.reduce((t, h) => t + h.qber, 0) / list.length).toFixed(1) + '%' : '–'

  return <main className="mx-auto max-w-6xl space-y-5 p-4">
    <h1 className="text-3xl font-bold">{PAGES[page]}</h1>
    <section className="panel flex flex-wrap items-end gap-4">
      <label className="text-sm">Qubits<select value={cfg.n} onChange={e => setCfg({ ...cfg, n: +e.target.value })} className="block rounded bg-black/40 p-2">{[10, 50, 100, 500, 1000].map(n => <option key={n}>{n}</option>)}</select></label>
      <label><input type="checkbox" checked={cfg.eve} onChange={e => setCfg({ ...cfg, eve: e.target.checked })} /> Enable Eve</label>
      {num('intercept', 'Intercept rate (0–1)', { min: 0, max: 1, step: 0.1 })}
      {num('sample', 'Sample share', { min: 0.1, max: 0.9, step: 0.1 })}
      {num('warn', 'Warning %', { min: 0, max: 100 })}{num('critical', 'Critical %', { min: 0, max: 100 })}
      <button disabled={busy} onClick={() => go('run')} className="rounded bg-violet-600 px-4 py-2">{busy ? 'Running…' : 'Generate and send'}</button>
      <button disabled={busy} onClick={() => go('compare')} className="rounded border border-cyan-400 px-4 py-2">Compare with and without Eve</button>
      <button onClick={reset} className="underline">Reset</button>
    </section>
    {err && <p role="alert" className="panel text-red-300">{String(err)}</p>}

    {page === 'dashboard' && <>
      <Stats items={[['Simulations', hist.length], ['Qubits sent', hist.reduce((t, h) => t + h.qubits, 0)], ['Average QBER', avg(scored)], ['Intercepted qubits', hist.reduce((t, h) => t + h.intercepted, 0)]]} />
      <p className="panel">Latest security status: {hist[0]?.status ?? 'no runs yet'}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <Chart title="Average QBER by Eve setting (%)" labels={['Eve off', 'Eve on']} data={[false, true].map(on => { const l = scored.filter(h => h.eve === on); return l.length ? l.reduce((t, h) => t + h.qber, 0) / l.length : null })} />
        <Chart title="QBER history (%)" labels={recent.map(h => '#' + h.id)} data={recent.map(h => h.qber)} />
      </div>
      <Table head={['Run', 'Time', 'Qubits', 'Eve', 'QBER', 'Status']} rows={hist.slice(0, 20).map(h => [h.id, new Date(h.at * 1000).toLocaleString(), h.qubits, h.eve ? 'On' : 'Off', h.qber?.toFixed(1) ?? '–', h.status])} /></>}

    {page !== 'dashboard' && !res && need}
    {page === 'alice' && <>{res && <Table head={['Qubit', 'Bit', 'Basis', 'State']} rows={rows.map(r => [r.i + 1, r.a_bit, r.a_basis, r.state])} />}<Visuals rows={res?.rows} /></>}
    {page === 'bob' && res && <>
      <Stats items={[['Matching bases', s.matching], ['Match rate', s.match_pct.toFixed(1) + '%'], ['Sifted key length', s.matching], ['Final key length', s.key_length]]} />
      <div className="grid gap-4 md:grid-cols-2">
        <Chart title="Alice and Bob bits (all qubits)" labels={['Same', 'Different']} data={[rows.filter(r => r.a_bit === r.b_bit).length, rows.filter(r => r.a_bit !== r.b_bit).length]} />
        <Chart title="Basis comparison" labels={['Matching', 'Different']} data={[s.matching, s.qubits - s.matching]} /></div>
      <Table head={['Qubit', 'Alice basis', 'Alice bit', 'Bob basis', 'Bob bit', 'Result']} rows={rows.map(r => [r.i + 1, r.a_basis, r.a_bit, r.b_basis, r.b_bit, !r.match ? 'Mismatch, discard' : r.sampled ? 'Match, sampled' : 'Match, key'])} />
      <p className="panel break-all font-mono text-xs">Alice demo key: {res.alice_key}<br />Bob demo key: {res.bob_key}</p></>}
    {page === 'eve' && res && (s.intercepted ? <>
      <Stats items={[['Intercepted qubits', s.intercepted], ['Errors in sample', s.errors]]} />
      <Table head={['Qubit', 'Alice state', 'Eve basis', 'Eve result', 'Bob basis', 'Bob bit', 'Alice bit']} rows={rows.filter(r => r.intercepted).map(r => [r.i + 1, r.state, r.e_basis, r.e_bit, r.b_basis, r.b_bit, r.a_bit])} /></>
      : <p className="panel">Eve intercepted nothing in this run. Enable Eve and generate again.</p>)}
    {page === 'qber' && res && <>
      <section className="panel flex flex-wrap items-center gap-6">
        <div className="grid h-32 w-32 place-items-center rounded-full" style={{ background: `conic-gradient(#a855f7 ${(qber || 0) * 3.6}deg,#1e293b 0)` }}>
          <div className="grid h-24 w-24 place-items-center rounded-full bg-[#070b1a] text-xl">{qber?.toFixed(1) ?? '–'}%</div></div>
        <div><h2 className="text-xl">{check?.status ?? s.status}</h2><p>{wrong.length} errors in {sampled.length} sampled bits. Sampled bits are left out of the key.</p>
          <button disabled={!sampled.length} onClick={recheck} className="mt-2 rounded bg-violet-600 px-4 py-1">Recheck with current thresholds</button></div></section>
      <div className="grid gap-4 md:grid-cols-3">
        <Chart title="Errors by basis" labels={['+', '×']} data={['+', '×'].map(b => wrong.filter(r => r.a_basis === b).length)} />
        <Chart title="Errors by interception" labels={['Intercepted', 'Untouched']} data={[true, false].map(v => wrong.filter(r => r.intercepted === v).length)} />
        {cmp && <Chart title="QBER comparison (%)" labels={['Without Eve', 'With Eve']} data={[cmp.clean.stats.qber, cmp.attacked.stats.qber]} />}</div></>}
    <p className="text-sm text-slate-400">Educational simulation, not production cryptography. QBER is estimated from disclosed sample bits. Low QBER does not prove there is no attacker, and high QBER may be noise. A real key also needs authentication, error correction and privacy amplification.</p>
  </main>
}

function Root() {
  const [hash, setHash] = useState(location.hash.slice(1))
  useEffect(() => { const f = () => setHash(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const page = hash === 'simulator' ? 'alice' : hash
  return <>
    <nav className="flex flex-wrap gap-5 border-b border-violet-500/30 p-4"><a href="#home" className="mr-auto font-bold text-cyan-300">QShield</a>
      {Object.entries({ ...PAGES, learn: 'Learn' }).map(([k, v]) => <a key={k} href={'#' + k} className={page === k ? 'text-cyan-300' : ''}>{v}</a>)}</nav>
    <div hidden={!PAGES[page]}><App page={PAGES[page] ? page : 'dashboard'} /></div>
    {page === 'learn' ? <Learn /> : !PAGES[page] && <Landing />}
  </>
}
createRoot(document.getElementById('root')).render(<Root />)
