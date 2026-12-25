import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// [title, ...steps]; each step is [explanation, illustration]
const lessons = [
 ['Quantum computing', ['It processes information using quantum states. Gates transform the states and measurement reads out ordinary bits.', 'state → gates → measurement → bits']],
 ['What is a qubit?', ['A qubit is a two-level quantum system, such as the polarization of a photon.', '|ψ⟩ = α|0⟩ + β|1⟩'], ['The squared sizes of α and β give the chances of reading 0 or 1.', '|α|² + |β|² = 1']],
 ['Bits and qubits', ['A classical bit is 0 or 1 and can be read without changing it.', 'bit: 1 → read → 1'], ['An unknown qubit cannot be copied perfectly, and measuring it can change it.', '|+⟩ → measure in + → |0⟩ or |1⟩']],
 ['Superposition', ['A Hadamard gate turns |0⟩ into an equal superposition.', 'H|0⟩ = |+⟩ = (|0⟩ + |1⟩)/√2'], ['It turns |1⟩ into the same mix with a minus sign.', 'H|1⟩ = |−⟩ = (|0⟩ − |1⟩)/√2']],
 ['Measurement', ['Measurement gives one outcome and leaves the qubit in the matching state.', '|+⟩ → 50% |0⟩, 50% |1⟩']],
 ['Rectilinear basis (+)', ['It distinguishes |0⟩ from |1⟩. These read with certainty here.', 'bit 0 = |0⟩ ↑   bit 1 = |1⟩ →']],
 ['Diagonal basis (×)', ['It distinguishes |+⟩ from |−⟩. Apply H, then measure.', 'bit 0 = |+⟩ ↗   bit 1 = |−⟩ ↘']],
 ['The BB84 protocol', ['Alice picks a bit and a basis, and sends the state.', 'bit 1, basis × → |−⟩'], ['Bob picks a basis and measures.', 'Bob: × → 1'], ['They announce bases, never the key bits, and keep matches.', '× = × → keep'], ['They compare a sample, discard it and process the rest.', 'sifted − sample = remaining key']],
 ['Intercept-resend attack', ['Alice sends |0⟩. Eve guesses the × basis.', '|0⟩ → Eve ×'], ['She gets + or − at random and resends that state.', 'Eve → |+⟩ (say)'], ['Bob measures in +, matching Alice, yet may read 1.', '|+⟩ → 50% error'], ['Eve guesses wrong half the time, so the expected error rate is ½ × ½.', 'expected QBER = 25%']],
 ['Quantum Bit Error Rate', ['QBER is the share of sampled sifted bits that disagree.', '3 errors / 40 bits = 7.5%'], ['A sample gives an estimate. Low is no guarantee of safety, and high may be noise.', 'small sample → wide uncertainty']],
 ['Applications', ['Quantum key distribution can supply keys for links between banks, government sites or data centres.', 'QKD → key → ordinary encryption'], ['It needs authentication and special hardware, and it does not replace all cryptography.', 'authenticated channel + QKD']]]

export default function Learn() {
  const [l, setL] = useState(0), [s, setS] = useState(0)
  const [title, ...steps] = lessons[l]
  const open = i => { setL(i); setS(0) }
  const next = () => s + 1 < steps.length ? setS(s + 1) : open(l + 1)
  const last = l === lessons.length - 1 && s === steps.length - 1
  return <div className="mx-auto grid max-w-5xl gap-4 p-4 md:grid-cols-[14rem_1fr]">
    <nav className="panel">{lessons.map(([t], i) => <button key={t} onClick={() => open(i)} className={`block w-full py-1 text-left ${i === l ? 'text-cyan-300' : ''}`}>{i + 1}. {t}</button>)}</nav>
    <article className="panel"><h1 className="text-2xl">{title}</h1><p className="text-sm">Step {s + 1} of {steps.length}</p>
      <AnimatePresence mode="wait"><motion.div key={`${l}-${s}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
        <p className="my-4">{steps[s][0]}</p><pre className="overflow-x-auto rounded bg-black/40 p-6 text-center text-lg text-cyan-200">{steps[s][1]}</pre></motion.div></AnimatePresence>
      <div className="mt-4 flex gap-3"><button disabled={!s} onClick={() => setS(s - 1)} className="rounded border border-violet-500 px-4 py-1 disabled:opacity-40">Previous step</button>
        <button disabled={last} onClick={next} className="rounded bg-violet-600 px-4 py-1 disabled:opacity-40">Next</button></div></article>
  </div>
}
