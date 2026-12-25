from typing import Literal
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, model_validator
from ..quantum import bb84
from ..database import history

router = APIRouter(prefix="/api/simulation")

class Thresholds(BaseModel):
    warn: float = Field(5, ge=0, le=100)
    critical: float = Field(11, ge=0, le=100)
    @model_validator(mode="after")
    def ordered(self):
        if self.warn > self.critical: raise ValueError("warn must not exceed critical")
        return self

class Config(Thresholds):
    n: Literal[10, 50, 100, 500, 1000] = 100
    eve: bool = False
    intercept: float = Field(1, ge=0, le=1)
    sample: float = Field(0.5, ge=0.1, le=0.9)

class Keys(Thresholds):
    alice: list[Literal[0, 1]]
    bob: list[Literal[0, 1]]

def execute(cfg):
    result = bb84.run(**cfg.model_dump())
    history.save(result["stats"])
    return result

@router.post("/run")
def run(cfg: Config): return execute(cfg)

@router.post("/compare")
def compare(cfg: Config):
    return {name: execute(cfg.model_copy(update={"eve": on})) for name, on in (("clean", False), ("attacked", True))}

@router.post("/qber")
def qber(k: Keys):
    if len(k.alice) != len(k.bob) or not k.alice:
        raise HTTPException(422, "Keys must be non-empty and equal in length")
    errors, value = bb84.qber_of(k.alice, k.bob)
    return dict(errors=errors, qber=value, status=bb84.assess(value, k.warn, k.critical))

@router.get("/history")
def get_history(): return history.recent()
