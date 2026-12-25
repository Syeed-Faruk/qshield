from fastapi import FastAPI
from .routes.simulation import router

app = FastAPI(title="QShield API")
app.include_router(router)

@app.get("/api/health")
def health(): return {"status": "ok"}
