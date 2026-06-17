from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Literal
from app.agents import generate_vc_question, evaluate_final_pitch, VCMove, FinalVerdict

app = FastAPI(title="VC Startup Pitch Simulator Engine")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Core Data Layout Schemas
class ChatTurn(BaseModel):
    role: Literal["founder", "vc"]
    vc_name: str = None
    content: str

class PitchProgressRequest(BaseModel):
    startup_name: str
    industry: str
    pitch: str
    chat_history: List[ChatTurn]
    next_vc: Literal["The Tech Optimist", "The Skeptical CFO", "The Product Purist"]

# 1. Endpoint Route: Request Next Question
@app.post("/api/pitch/next-question", response_model=VCMove)
async def next_question(data: PitchProgressRequest):
    try:
        # Standardize the history objects into clean dictionaries
        history_dicts = []
        for turn in data.chat_history:
            speaker = turn.vc_name if turn.role == "vc" else "Founder"
            history_dicts.append({
                "role": turn.role,
                "content": f"[{speaker}]: {turn.content}"
            })
            
        question_data = await generate_vc_question(
            startup_name=data.startup_name,
            industry=data.industry,
            pitch=data.pitch,
            chat_history=history_dicts,
            next_vc=data.next_vc
        )
        return question_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 2. Endpoint Route: Final Summary Evaluation
@app.post("/api/pitch/evaluate", response_model=FinalVerdict)
async def evaluate_pitch(data: PitchProgressRequest):
    try:
        # Standardize the history objects into clean dictionaries
        history_dicts = []
        for turn in data.chat_history:
            speaker = turn.vc_name if turn.role == "vc" else "Founder"
            history_dicts.append({
                "role": turn.role,
                "content": f"[{speaker}]: {turn.content}"
            })
        
        verdict = await evaluate_final_pitch(
            startup_name=data.startup_name,
            industry=data.industry,
            pitch=data.pitch,
            chat_history=history_dicts
        )
        return verdict
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)