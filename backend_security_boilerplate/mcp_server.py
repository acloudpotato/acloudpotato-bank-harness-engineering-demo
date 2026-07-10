"""
Acloudpotato Bank - Model Context Protocol (MCP) Server (mcp_server.py)
Provides secure enterprise tools for Policy FAQ lookups and Customer Database audits.
"""

import sqlite3
import os
import logging
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

# Initialize logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("mcp_server")

app = FastAPI(
    title="Acloudpotato Bank MCP Server",
    description="Provides secure system tools and corporate knowledge to the Gemini Agent",
    version="1.0.0"
)

# ─── DATABASE SETUP & SEEDING ───
DB_PATH = "acloudpotato_bank.db"

def init_db():
    """
    Initializes the secure banking database and seeds it with active accounts.
    """
    logger.info("Initializing SQLite ledger database...")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create accounts table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS accounts (
            username TEXT PRIMARY KEY,
            account_number TEXT,
            checking_balance REAL,
            savings_balance REAL,
            credit_score INTEGER,
            risk_rating TEXT
        )
    """)
    
    # Seed data
    accounts = [
        ('alice', '3051-9981-4201', 3120.15, 14850.42, 780, 'Low'),
        ('bob', '4092-1102-3349', 1290.80, 8240.50, 620, 'Medium'),
        ('charlie', '5521-8841-9902', 4550.00, 125000.00, 810, 'Low')
    ]
    
    for acc in accounts:
        cursor.execute("""
            INSERT OR REPLACE INTO accounts 
            (username, account_number, checking_balance, savings_balance, credit_score, risk_rating)
            VALUES (?, ?, ?, ?, ?, ?)
        """, acc)
        
    conn.commit()
    conn.close()
    logger.info("Database successfully seeded.")

# Run database initialization
init_db()

# ─── POLICY FAQ DIRECTORY ───
FAQ_DATA = {
    "wire_transfer": "Domestic wire transfers clear in 24 hours. Fee is $15. International transfers take 3-5 business days. Fee is $45.",
    "routing_number": "Acloudpotato Bank routing transit number (RTN) is 021000021 (New York processing branch).",
    "overdraft_policy": "Overdraft fee is $35 per transaction, capped at a maximum of 3 penalties ($105) per business day.",
    "password_reset": "Corporate policy mandates password resets via self-service portal or SMS confirmation token. Support specialists cannot ask for passwords over chat."
}

# ─── API MODELS ───
class PolicyQuery(BaseModel):
    query: str

class AuditRequest(BaseModel):
    username: str
    requester_username: str  # Session validation checks!

# ─── TOOL ENDPOINTS ───
@app.get("/tools")
async def list_tools():
    """
    MCP / OpenAPI Tool Discovery schema. Exposes available capabilities to Agent Registry.
    """
    return {
        "tools": [
            {
                "name": "search_policy_faq",
                "description": "Searches the internal bank Policy FAQ database for wire transfers, routing details, overdraft caps, and security guidelines.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "query": {"type": "string", "description": "Keyword search terms (e.g., 'routing', 'wire fee', 'overdraft')"}
                    },
                    "required": ["query"]
                }
            },
            {
                "name": "audit_customer_account",
                "description": "Performs a secure ledger audit of checking/savings balances, credit scores, and risk parameters.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "username": {"type": "string", "description": "The customer's unique username (e.g., 'alice', 'bob', 'charlie')"},
                        "requester_username": {"type": "string", "description": "The active session's authenticated username (for security checks)"}
                    },
                    "required": ["username", "requester_username"]
                }
            }
        ]
    }

@app.post("/tools/search_policy_faq")
async def search_policy_faq(payload: PolicyQuery):
    """
    FAQ Search RAG Tool.
    """
    logger.info(f"Policy FAQ lookup requested for query: '{payload.query}'")
    query_lower = payload.query.lower()
    
    # Simple semantic/keyword matcher over standard guidelines
    results = []
    for key, text in FAQ_DATA.items():
        if key.replace("_", " ") in query_lower or any(word in query_lower for word in key.split("_")):
            results.append(f"[{key.upper()}] {text}")
            
    if not results:
        return {"result": "No explicit policy matched. Redirecting to manual human specialist."}
        
    return {"result": "\n".join(results)}

@app.post("/tools/audit_customer_account")
async def audit_customer_account(payload: AuditRequest):
    """
    Secure Ledger Audit Database Tool. Enforces session authorization guards.
    """
    logger.info(f"Database ledger audit requested by '{payload.requester_username}' for user '{payload.username}'")
    
    # 💡 HARNESS ENGINEERING: Session validation boundary
    if payload.username != payload.requester_username:
        logger.warning(f"UNAUTHORIZED ACCESS BLOCKED: User '{payload.requester_username}' attempted to view '{payload.username}' data!")
        raise HTTPException(
            status_code=403, 
            detail="Forbidden: You can only query balance ledger information relating to your own authenticated account."
        )
        
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT account_number, checking_balance, savings_balance, credit_score, risk_rating FROM accounts WHERE username = ?",
            (payload.username,)
        )
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=404, detail="Customer account record not found.")
            
        return {
            "account_number": row[0],
            "checking_balance": row[1],
            "savings_balance": row[2],
            "credit_score": row[3],
            "risk_rating": row[4]
        }
    except Exception as e:
        logger.error(f"Failed to query database: {e}")
        raise HTTPException(status_code=500, detail="Secure database retrieval failed.")
