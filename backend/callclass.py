from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from algorithms.simulate import simulate as run_simulate
from algorithms.analysis import find_unreachable, find_dead
from algorithms.validate import validate as run_validate
from algorithms.minimize import minimize as run_minimize

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://frontend-lovat-five-50.vercel.app"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)

class SimulateRequest(BaseModel):
    automaton: dict
    input: str


@app.post("/simulate")
def simulate(body: SimulateRequest):
    try:
        return run_simulate(body.automaton, body.input)
    except ValueError as e:
        raise HTTPException(400, str(e))
    except KeyError as e:  # automaton thiếu start/alphabet/accepts/transitions...
        raise HTTPException(400, f"Automaton thiếu trường {e}")
    except TypeError:  # sai kiểu, vd transitions: [1] hay accepts: 5
        raise HTTPException(400, "Automaton sai kiểu dữ liệu")

class AutomatonRequest(BaseModel):
    automaton: dict

@app.post("/analyze")
def analyze(req: AutomatonRequest):
    try:
        a = req.automaton
        return {"unreachable": find_unreachable(a), "dead": find_dead(a)}
    except (KeyError, TypeError) as e:
        raise HTTPException(status_code=400, detail=f"Automaton thiếu trường hoặc sai định dạng: {e}")

@app.post("/validate")
def validate(req: AutomatonRequest):
    try:
        return run_validate(req.automaton)
    except (KeyError, TypeError) as e:
        raise HTTPException(400, f"Automaton thiếu trường hoặc sai định dạng: {e}")

from algorithms.nfa_to_dfa import nfa_to_dfa as run_nfa_to_dfa

@app.post("/nfa-to-dfa")
def nfa_to_dfa(req: AutomatonRequest):
    try:
        return run_nfa_to_dfa(req.automaton)
    except (KeyError, TypeError) as e:
        raise HTTPException(400, f"Automaton thiếu trường hoặc sai định dạng: {e}")
@app.post("/minimize")
def minimize(req: AutomatonRequest):
    try:
        return run_minimize(req.automaton)
    except ValueError as e:
        raise HTTPException(400, str(e))
    except (KeyError, TypeError) as e:
        raise HTTPException(400, f"Automaton thiếu trường hoặc sai định dạng: {e}")
