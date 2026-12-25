# QShield
Needs Python 3.10+ and Node 18+.

Backend (terminal 1):
    cd backend
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    uvicorn app.main:app --reload

Frontend (terminal 2):
    cd frontend && npm install && npm run dev

App: http://localhost:5173  ·  API docs: http://localhost:8000/docs

Expected: with Eve at intercept rate 1 and 1000 qubits, QBER is near 25%; without Eve it is 0% (no channel noise is modelled).
