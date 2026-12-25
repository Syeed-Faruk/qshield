import React from 'react'
import { motion } from 'framer-motion'
import { Send, Inbox, Eye, Play, BookOpen } from 'lucide-react'

const dots = Array.from({ length: 30 }, (_, i) => ({ left: (i * 37) % 100, top: (i * 61) % 100, time: 4 + (i % 5) }))
const people = [[Send, 'Alice, the sender', 'Picks random bits and bases, then sends one qubit per bit.'],
  [Inbox, 'Bob, the receiver', 'Measures each qubit in a basis he picks at random.'],
  [Eye, 'Eve, the eavesdropper', 'Measures qubits on the way and sends on what she saw, which can leave errors.']]

export default function Landing() {
  return <div className="mx-auto max-w-5xl space-y-12 p-4">
    <section className="relative overflow-hidden py-24 text-center">
      {dots.map((d, i) => <motion.span key={i} aria-hidden="true" className="absolute h-1.5 w-1.5 rounded-full bg-cyan-300/50"
        style={{ left: `${d.left}%`, top: `${d.top}%` }} animate={{ y: [0, -30, 0], opacity: [0.2, 1, 0.2] }} transition={{ duration: d.time, repeat: Infinity }} />)}
      <h1 className="relative text-5xl font-bold">Experience the future of quantum-secure communication.</h1>
      <p className="relative mx-auto mt-4 max-w-xl">Quantum cryptography uses the rules of measurement to share keys. Reading a qubit in the wrong basis can change it, so eavesdropping can leave traces.</p>
      <div className="relative mt-8 flex justify-center gap-4">
        <a href="#simulator" className="flex gap-2 rounded bg-violet-600 px-5 py-3"><Play size={20} />Start simulation</a>
        <a href="#learn" className="flex gap-2 rounded border border-cyan-400 px-5 py-3"><BookOpen size={20} />Learn BB84</a></div>
    </section>
    <section className="grid gap-4 md:grid-cols-3">{people.map(([Icon, name, text]) => <div key={name} className="panel"><Icon className="text-cyan-300" /><h2 className="my-2 text-lg">{name}</h2><p>{text}</p></div>)}</section>
    <section><h2 className="mb-3 text-2xl">How BB84 works</h2><ol className="list-decimal space-y-1 pl-6">
      {['Alice encodes random bits in random bases.', 'Bob measures in random bases.', 'They publicly compare bases and keep the matches.', 'They disclose a sample to estimate the error rate, then discard it.', 'If errors are acceptable, the rest goes on to error correction and privacy amplification.'].map(t => <li key={t}>{t}</li>)}</ol></section>
    <section><h2 className="mb-3 text-2xl">What you can try</h2><p>Run up to 1000 qubits, switch Eve on and off, compare error rates, follow single qubits through their circuits and measure states on the Bloch sphere.</p></section>
  </div>
}
