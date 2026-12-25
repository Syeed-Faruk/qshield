from functools import lru_cache
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

KETS = {(0,0):"|0⟩",(1,0):"|1⟩",(0,1):"|+⟩",(1,1):"|−⟩"}  # (bit, basis); basis 0 is +, 1 is ×

@lru_cache
def p_one(bit, prep, meas):
    """Probability of reading 1, from the Qiskit state vector of the BB84 circuit."""
    qc = QuantumCircuit(1)
    if bit: qc.x(0)
    if prep: qc.h(0)
    if meas: qc.h(0)
    return float(Statevector.from_instruction(qc).probabilities()[1])

def measure(rng, bits, prep, meas):
    p = np.array([p_one(int(b), int(a), int(m)) for b, a, m in zip(bits, prep, meas)])
    return (rng.random(len(p)) < p).astype(int)

def assess(qber, warn, critical):
    if qber is None: return "Inconclusive: no bits sampled"
    if qber >= critical: return "Critical QBER: abort communication"
    if qber >= warn: return "High QBER: possible eavesdropping or channel noise"
    return "Low QBER: no significant interference detected"

def qber_of(a, b):
    errors = sum(x != y for x, y in zip(a, b))
    return errors, (100 * errors / len(a) if a else None)

def run(n, eve, intercept=1.0, sample=0.5, warn=5.0, critical=11.0, seed=None):
    rng = np.random.default_rng(seed)
    a_bits, a_bases, b_bases, e_bases = (rng.integers(0, 2, n) for _ in range(4))
    hit = rng.random(n) < (intercept if eve else 0)
    e_bits = measure(rng, a_bits, a_bases, e_bases)
    # Eve resends what she measured, in her own basis
    sent_bit = np.where(hit, e_bits, a_bits)
    sent_basis = np.where(hit, e_bases, a_bases)
    b_bits = measure(rng, sent_bit, sent_basis, b_bases)
    sifted = np.flatnonzero(a_bases == b_bases)
    k = max(1, round(len(sifted) * sample)) if len(sifted) else 0
    sampled = set(rng.choice(sifted, k, replace=False).tolist())
    errors, qber = qber_of([a_bits[i] for i in sorted(sampled)], [b_bits[i] for i in sorted(sampled)])
    key = [i for i in sifted if i not in sampled]
    sym = "+×"
    rows = [dict(i=i, a_bit=int(a_bits[i]), a_basis=sym[a_bases[i]], state=KETS[int(a_bits[i]), int(a_bases[i])],
                 intercepted=bool(hit[i]), e_basis=sym[e_bases[i]] if hit[i] else None,
                 e_bit=int(e_bits[i]) if hit[i] else None, b_basis=sym[b_bases[i]], b_bit=int(b_bits[i]),
                 match=bool(a_bases[i] == b_bases[i]), sampled=i in sampled) for i in range(n)]
    return dict(rows=rows, stats=dict(
        qubits=n, eve=eve, matching=len(sifted), match_pct=100*len(sifted)/n, intercepted=int(hit.sum()),
        sampled=len(sampled), errors=int(errors), qber=None if qber is None else float(qber),
        key_length=len(key), status=assess(qber, warn, critical)),
        alice_key="".join(str(a_bits[i]) for i in key), bob_key="".join(str(b_bits[i]) for i in key))
