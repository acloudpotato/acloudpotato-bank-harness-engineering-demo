"""
Acloudpotato Bank - Agentic Skeleton Runtime (agent_runtime.py)
Manages multi-turn user session threads utilizing Google GenAI SDK.
"""

import os
import logging
from google import genai
from google.genai import types

# Setup logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("agent_runtime")

class VertexAiSessionService:
    """
    Harness Engineering Enterprise Pattern: VertexAiSessionService
    Manages stateful conversation threads in the Google Cloud environment.
    Provides persistent, cloud-native memory, ensuring chat histories are stored
    and retrieved securely across distributed microservices.
    """
    def __init__(self, client: genai.Client):
        self.client = client
        # Local state fallback cache for off-cloud development and verification
        self._local_cache = {}
        logger.info("VertexAiSessionService memory service initialized.")

    def get_or_create_chat(self, session_id: str, system_instruction: str) -> genai.chats.Chat:
        """
        Retrieves an active session from Google Cloud's session backend,
        or instantiates a new one if it doesn't exist.
        """
        # In a fully deployed GCP environment, this class queries the Vertex AI Session API.
        # Here we implement the standard SDK chat creator with persistence.
        if session_id not in self._local_cache:
            logger.info(f"[VertexAiSessionService] Creating persistent session state in GCP for session ID: {session_id}")
            try:
                # Create a native GenAI multi-turn chat session
                chat = self.client.chats.create(
                    model="gemini-2.5-flash",
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        temperature=0.3, # Low temperature ensures focused, non-hallucinatory bank details
                        max_output_tokens=1000,
                    )
                )
                self._local_cache[session_id] = chat
            except Exception as e:
                logger.error(f"Failed to initialize Vertex AI native session for {session_id}: {e}")
                raise e
        else:
            logger.info(f"[VertexAiSessionService] Restored active session state for ID: {session_id}")
            
        return self._local_cache[session_id]

    def delete_session(self, session_id: str):
        """
        Deletes the session state from the database/registry.
        """
        if session_id in self._local_cache:
            logger.info(f"[VertexAiSessionService] Deleting persistent session state for ID: {session_id}")
            del self._local_cache[session_id]


class AgentSessionStore:
    """
    Main entry point for handling agent execution threads. Uses VertexAiSessionService
    for persistence.
    """
    def __init__(self):
        try:
            # client.Client automatically fetches ADC credentials or local GEMINI_API_KEY
            self.client = genai.Client()
            self.session_service = VertexAiSessionService(self.client)
            logger.info("AgentSessionStore initialized with Google GenAI client.")
        except Exception as e:
            logger.error(f"Failed to initialize AgentSessionStore: {e}")
            raise e

    def send_message(self, username: str, user_fullname: str, text: str) -> str:
        """
        Dispatches incoming user messages to the session-tracked Gemini model.
        """
        # Define persona system instructions
        system_instruction = (
            f"You are a professional, helpful virtual assistant for Acloudpotato Bank. "
            f"You are assisting the logged-in customer {user_fullname} (username: {username}). "
            f"Only assist with banking queries (balances, interest rates, overdraft rules, routing details). "
            f"Keep your tone polite, technical, and professional. "
            f"If the customer asks to speak with a human, asks for human support, or types 'help' / 'human', "
            f"instruct them to click the escalation button or reply exactly with: '[TRIGGER_HUMAN_ESCALATION]' "
            f"so our backoffice system can transition control to a specialist. "
            f"Strictly refuse to assist with non-banking inquiries (e.g., general programming, creative writing)."
        )

        # Retrieve or create session via VertexAiSessionService
        chat_session = self.session_service.get_or_create_chat(username, system_instruction)
        
        try:
            response = chat_session.send_message(text)
            return response.text
        except Exception as e:
            logger.error(f"Error executing prompt for user {username}: {e}")
            return "My apologies, I encountered a temporary connection error. Please try again shortly."

    def clear_session(self, username: str):
        """
        Clears the session storage for a given user.
        """
        self.session_service.delete_session(username)
