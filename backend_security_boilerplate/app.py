"""
Acloudpotato Bank - Agentic Skeleton Web API (app.py)
Exposes endpoints for chat, session resets, and escalation triggers.
Designed for serverless deployment on Google Cloud Agent Engine.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import logging
from agent_runtime import AgentSessionStore

# Initialize logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("app")

app = FastAPI(
    title="Acloudpotato Bank Agentic Core API",
    description="Lab 2 Skeleton Agent powered by Google Cloud Agent Platform and FastAPI",
    version="1.0.0"
)

# 💡 HARNESS ENGINEERING: Configure CORS so our front-end customer.html can communicate
# securely across origins during local and cloud-based simulation.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In high-compliance environments, restrict to trusted domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instantiate the stateful session registry
try:
    session_store = AgentSessionStore()
except Exception as e:
    logger.critical(f"Failed to load GenAI engine: {e}")
    # We do not crash the container so that it can render clean diagnostic health-check logs.

class ChatRequest(BaseModel):
    username: str
    fullName: str
    message: str

@app.get("/health")
async def health_check():
    """
    Standard load-balancer and serverless engine health probe.
    """
    return {"status": "HEALTHY", "engine": "Gemini-2.5-Flash"}

@app.post("/api/chat")
async def chat_endpoint(req: ChatRequest):
    """
    Main route to process customer support conversations.
    """
    logger.info(f"Incoming message from user '{req.username}': {req.message}")
    
    if not req.username or not req.fullName or not req.message:
        raise HTTPException(status_code=400, detail="Missing required parameters (username, fullName, message).")
        
    try:
        # Send message to model and get response
        raw_reply = session_store.send_message(req.username, req.fullName, req.message)
        
        # 💡 HARNESS ENGINEERING: Check if the AI has triggered an escalation boundary.
        # This decouples frontend state parsing from backend model completions.
        escalate_trigger = "[TRIGGER_HUMAN_ESCALATION]" in raw_reply
        
        # Clean the reply string so the raw bracket code is hidden from the customer's UI view
        clean_reply = raw_reply.replace("[TRIGGER_HUMAN_ESCALATION]", "").strip()
        
        return {
            "reply": clean_reply,
            "escalate": escalate_trigger
        }
    except Exception as e:
        logger.error(f"Error handling request: {e}")
        raise HTTPException(status_code=500, detail="Internal agent runtime completion error.")

@app.post("/api/chat/reset/{username}")
async def reset_endpoint(username: str):
    """
    Removes the user session thread to restart conversations from scratch.
    """
    session_store.clear_session(username)
    return {"status": "SUCCESS", "message": f"Session memory cleared for user '{username}'"}
