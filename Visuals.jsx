import React, { useState } from 'react'
import { motion } from 'framer-motion'

// Points on the x–z great circle of the Bloch sphere
const POINT = { '|0⟩': [120, 30], '|1⟩': [120, 210], '|+⟩': [210, 120], '|−⟩': [30, 120] }
const STATE = { '+': ['|0⟩', '|1⟩'], '×': ['|+⟩', '|−⟩'] }

function Bloch({ state }) {
  const [x, y] = POINT[state]
  return <svg viewBox="0 0 240 240" className="w-full max-w-xs" role="img" aria-label={`Bloch sphere showing ${state}`}>
    <circle cx="120" cy="120" r="90" fill="#8b5cf615" stroke="#8b5cf6" />
    <ellipse cx="120" cy="120" rx="90" ry="28" fill="none" stroke="#64748b" strokeDasharray="4" />
    <path d="M120 30V210" stroke="#22d3ee" /><path d="M30 120H210" stroke="#a855f7" />
    <motion.line x1="120" y1="120" initial={false} animate={{ x2: x, y2: y }} stroke="#fff" strokeWidth="3" />
    <motion.circle r="6" fill="#fff" initial={false} animate={{ cx: x, cy: y }} />
    {Object.entries(POINT).map(([k, [px, py]]) => <text key={k} x={px + (px - 120) * 0.18} y={py + (py - 120) * 0.18 + 4} textAnchor="middle" fill="#e6e9ff" fontSize="13">{k}</text>)}
  </svg>
}

const Gate = ({ label }) => <span className="rounded border border-cyan-400 bg-[#070b1a] px-3 py-1">{label}</span>
const Wire = ({ who, gates }) => <div className="mb-3"><p className="text-sm">{who}</p>
  <div className="flex items-center gap-4 border-violet-500 py-2">|0⟩ ─ {gates.map((g, i) => <Gate key={i} label={g} />)}</div></div>
const prepare = (bit, basis) => [bit ? 'X' : 'I', basis === '×' ? 'H' : 'I']
const readout = basis => [basis === '×' ? 'H' : 'I', 'M']

export default function Visuals({ rows }) {
  const [i, setI] = useState(0), [play, setPlay] = useState(0)
  const [state, setState] = useState('|0⟩'), [note, setNote] = useState('Pick a state, then measure it.')
  const r = rows?.[Math.min(i, rows.length - 1)]

  function measure(basis) {
    const same = STATE[basis].includes(state)
    const out = same ? state : STATE[basis][Math.random() < 0.5 ? 0 : 1]
    setNote(`${basis} basis on ${state}: ${same ? 'certain result' : '50/50 result'}, collapsed to ${out} (bit ${STATE[basis].indexOf(out)}).`)
    setState(out)
  }

  return <section className="grid gap-4 md:grid-cols-2">
    <div className="panel"><h2>Bloch sphere</h2>
      <div className="flex gap-2">{Object.keys(POINT).map(k => <button key={k} onClick={() => { setState(k); setNote(`Prepared ${k}.`) }} className="rounded border border-violet-500 px-3">{k}</button>)}</div>
      <Bloch state={state} />
      <div className="flex gap-2">{['+', '×'].map(b => <button key={b} onClick={() => measure(b)} className="rounded bg-violet-600 px-3 py-1">Measure in {b}</button>)}</div>
      <p className="mt-2 text-sm">{note} Cyan axis: rectilinear (+). Purple axis: diagonal (×).</p></div>

    <div className="panel"><h2>Circuit and transmission</h2>
      {!r ? <p className="mt-2">Run a simulation to follow its qubits here.</p> : <>
        <label className="text-sm">Qubit <input type="number" min="1" max={rows.length} value={r.i + 1} className="w-20 rounded bg-black/40 p-1"
          onChange={e => { setI(Math.max(0, +e.target.value - 1)); setPlay(0) }} /></label>
        <button onClick={() => setPlay(play + 1)} className="ml-3 rounded bg-violet-600 px-3 py-1">Send qubit</button>
        <div className="relative my-6 h-14">
          <div className="absolute inset-x-0 top-3 h-px bg-violet-500" />
          {play > 0 && <motion.div key={`${r.i}-${play}`} className="absolute top-1 h-4 w-4 rounded-full bg-cyan-300"
            initial={{ left: '0%' }} animate={{ left: r.intercepted ? ['0%', '48%', '48%', '96%'] : '96%', backgroundColor: r.intercepted ? ['#67e8f9', '#67e8f9', '#f472b6', '#f472b6'] : '#67e8f9' }}
            transition={{ duration: 2.5 }} />}
          <div className="absolute inset-x-0 top-7 flex justify-between text-sm"><span>Alice</span><span>{r.intercepted ? 'Eve intercepts' : 'No interception'}</span><span>Bob</span></div>
        </div>
        <Wire who={`Alice prepares ${r.state}`} gates={prepare(r.a_bit, r.a_basis)} />
        {r.intercepted && <><Wire who={`Eve measures in ${r.e_basis}, reads ${r.e_bit}`} gates={[...prepare(r.a_bit, r.a_basis), ...readout(r.e_basis)]} />
          <Wire who="Eve prepares a new qubit for Bob" gates={prepare(r.e_bit, r.e_basis)} /></>}
        <Wire who={`Bob measures in ${r.b_basis}, reads ${r.b_bit}`} gates={[...prepare(r.intercepted ? r.e_bit : r.a_bit, r.intercepted ? r.e_basis : r.a_basis), ...readout(r.b_basis)]} />
        <p className="text-sm">X flips the bit, H switches basis, I does nothing, M measures.</p></>}
    </div>
  </section>
}
