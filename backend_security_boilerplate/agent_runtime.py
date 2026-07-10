"""
Acloudpotato Bank - Security & Operations Boilerplate Agent Runtime (agent_runtime.py)
Pre-grounded ADK agent incorporating VertexAiSessionService memory and local MCP tool integrations.
"""

import os
import logging
import requests
from google import genai
from google.genai import types

# Setup logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("agent_runtime")

# Port of local MCP Server
MCP_SERVER_URL = "http://127.0.0.1:8081"


# ─── TOOL DEFINITIONS FOR MODEL CONTEXT PROTOCOL ───

def search_policy_faq(query: str) -> str:
    """
    Searches the internal bank Policy FAQ database for wire transfers, routing details, overdraft caps, and security guidelines.
    """
    logger.info(f"[Boilerplate Tool] Calling search_policy_faq with query: '{query}'")
    try:
        resp = requests.post(f"{MCP_SERVER_URL}/tools/search_policy_faq", json={"query": query})
        if resp.status_code == 200:
            return resp.json().get("result", "No results found.")
        return "Failed to retrieve policy rules from FAQ server."
    except Exception as e:
        logger.error(f"Error calling FAQ MCP server: {e}")
        return "Policy FAQ server is temporarily offline."


def audit_customer_account(username: str, requester_username: str) -> str:
    """
    Performs a secure ledger audit of checking/savings balances, credit scores, and risk parameters.
    """
    logger.info(f"[Boilerplate Tool] Calling audit_customer_account for '{username}' requested by '{requester_username}'")
    try:
        resp = requests.post(
            f"{MCP_SERVER_URL}/tools/audit_customer_account",
            json={"username": username, "requester_username": requester_username}
        )
        if resp.status_code == 200:
            data = resp.json()
            return (
                f"Ledger Audit Results for {username}:\n"
                f"• Account Number: {data.get('account_number')}\n"
                f"• Checking Balance: ${data.get('checking_balance'):,.2f}\n"
                f"• Savings Balance: ${data.get('savings_balance'):,.2f}\n"
                f"• Credit Rating Score: {data.get('credit_score')}\n"
                f"• Customer Risk Rating: {data.get('risk_rating')}"
            )
        elif resp.status_code == 403:
            return "ACCESS DENIED: You are unauthorized to view account details for other users."
        return "Failed to audit database accounts."
    except Exception as e:
        logger.error(f"Error calling DB Audit MCP server: {e}")
        return "Ledger Database server is temporarily offline."


class VertexAiSessionService:
    """
    VertexAiSessionService memory manager keeping track of multi-turn chat states in Google Cloud.
    """
    def __init__(self, client: genai.Client):
        self.client = client
        self._local_cache = {}
        logger.info("Boilerplate VertexAiSessionService memory service initialized.")

    def get_or_create_chat(self, session_id: str, system_instruction: str) -> genai.chats.Chat:
        if session_id not in self._local_cache:
            logger.info(f"[VertexAiSessionService] Creating new session state for user: {session_id}")
            try:
                # Provide tools list containing our pre-declared function endpoints
                tools_list = [search_policy_faq, audit_customer_account]
                
                chat = self.client.chats.create(
                    model="gemini-2.5-flash",
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        temperature=0.2, # Highly deterministic
                        max_output_tokens=1000,
                        tools=tools_list # Bind MCP tools directly to the Gemini chat
                    )
                )
                self._local_cache[session_id] = chat
            except Exception as e:
                logger.error(f"Failed to create chat session: {e}")
                raise e
        return self._local_cache[session_id]

    def delete_session(self, session_id: str):
        if session_id in self._local_cache:
            del self._local_cache[session_id]


class AgentSessionStore:
    def __init__(self):
        try:
            self.client = genai.Client()
            self.session_service = VertexAiSessionService(self.client)
            logger.info("Boilerplate AgentSessionStore initialized with Google GenAI client.")
        except Exception as e:
            logger.error(f"Failed to initialize GenAI: {e}")
            raise e

    def send_message(self, username: str, user_fullname: str, text: str) -> str:
        system_instruction = (
            f"You are a professional, helpful virtual assistant for Acloudpotato Bank. "
            f"You are assisting the logged-in customer {user_fullname} (username: {username}). "
            f"Only assist with banking queries (balances, interest rates, overdraft rules, routing details). "
            f"You have access to tools 'search_policy_faq' and 'audit_customer_account'. Always use them "
            f"when the customer asks questions about their accounts or general policies. "
            f"When using 'audit_customer_account', always pass requester_username='{username}'. "
            f"Keep your tone polite, technical, and professional. "
            f"If the customer asks to speak with a human, asks for human support, or types 'help' / 'human', "
            f"instruct them to click the escalation button or reply exactly with: '[TRIGGER_HUMAN_ESCALATION]' "
            f"so our backoffice system can transition control to a specialist. "
            f"Strictly refuse to assist with non-banking inquiries (e.g., general programming, creative writing)."
        )

        chat_session = self.session_service.get_or_create_chat(username, system_instruction)
        
        try:
            response = chat_session.send_message(text)
            return response.text
        except Exception as e:
            logger.error(f"Error executing prompt: {e}")
            return "My apologies, I encountered a temporary connection error. Please try again shortly."

    def clear_session(self, username: str):
        self.session_service.delete_session(username)
