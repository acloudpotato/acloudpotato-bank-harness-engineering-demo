# 📖 Google Codelab: Lab 2 — Intelligence: Grounding with Data & Tools
## Grounding Gemini with Vertex AI Search (RAG) and Model Context Protocol (MCP) Servers

Welcome to the second phase of Acloudpotato Bank's AI transformation!

In **Codelab 1**, you built a stateful ADK agent Skeleton that can talk and remember. However, it is still blind and handless. If Bob asks for routing numbers or Alice asks about checking balance limits, Gemini cannot retrieve live data and can only provide generic disclaimers. 

In this lab, you will give your agent **intelligence and enterprise utility**. First, you will connect the agent to policy documents using **Vertex AI Search (RAG)**. Then, you will wrap the bank's active SQLite database ledger into a secure **Model Context Protocol (MCP) Server** and register it in the Google Cloud **Agent Registry**, enabling Gemini to dynamically invoke tools at runtime.

---

### 🗺️ Journey State Map
```
[Codelab 1: Foundations — Your First AI Agent]
                     │
                     ▼
==================================================
  YOU ARE HERE: Codelab 2 — Intelligence (Grounding)
==================================================
                     │
                     ▼
[Codelab 3: Hardening — Safety, Privacy & Protection]
                     │
                     ▼
[Codelab 4: Operations — Scaling & Monitoring]
```

---

## 1. Setting Up Vertex AI Search (Vector RAG)

Beginners learn visual concepts faster by interacting directly with the Google Cloud Console first.

### Step 1.1: Upload Policy PDFs to Cloud Storage (Console)
1. Open the Google Cloud Console and navigate to **Cloud Storage** > **Buckets**.
2. Click **Create** and name your bucket: `acloudpotato-bank-policies-[YOUR_PROJECT_ID]`.
3. Select a region (e.g., `us-central1`) and click **Create**.
4. In your bucket dashboard, upload the bank's Policy PDF documents (containing routing details, wire fees, and overdraft parameters).

*CLI Equivalent:*
```bash
gsutil mb -l us-central1 gs://acloudpotato-bank-policies-[YOUR_PROJECT_ID]
gsutil cp ../policies/*.pdf gs://acloudpotato-bank-policies-[YOUR_PROJECT_ID]/
```

### Step 1.2: Create a Vertex AI Search Data Store (Console)
1. In the GCP Console, search for and select **Search & Conversation** (or Vertex AI Agent Builder).
2. Click **New Data Store** and choose **Cloud Storage** as your source.
3. Select **Unstructured Documents** (such as PDF files).
4. Browse and select your bucket: `gs://acloudpotato-bank-policies-[YOUR_PROJECT_ID]`.
5. Name your Data Store: `acloudpotato-policy-rag-store`.
6. Click **Create**. The platform will automatically extract and index the PDF contents into high-performance semantic search chunks.

---

## 2. Implementing the MCP Server

We have provided a fully functional SQLite ledger database and API schema under `backend/mcp_servers/mcp_server.py`. 

### Step 2.1: Review the MCP Tool Contract
Open `/harness-engineering/backend/mcp_servers/mcp_server.py` and inspect how tools are exposed for discovery:

```python
@app.get("/tools")
async def list_tools():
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
```

### Step 2.2: Launch the MCP Server Locally
Navigate to the MCP subdirectory and start the server:
```bash
cd backend/mcp_servers
source ../venv/bin/activate
pip install -r ../requirements.txt

# Run the MCP FastAPI app on port 8081
uvicorn mcp_server:app --host 127.0.0.1 --port 8081 --reload
```

### Step 2.3: Test Tool Discoverability
Verify that the server is online and exposing its schemas correctly:
```bash
curl http://127.0.0.1:8081/tools
```

---

## 3. Registering Tools in the Agent Registry

The Google Cloud **Agent Registry** is a secure, central directory of all microservices, databases, and APIs available to your agents. 

### Step 3.1: Enroll the MCP Tools (Console)
1. Open the GCP Console and navigate to **Vertex AI** > **Agent Platform** > **Agent Registry**.
2. Click **Register Tool**.
3. Choose **OpenAPI Schema** (which FastAPI hosts automatically at `/openapi.json`).
4. Enter your endpoint: `http://localhost:8081/tools` (or your deployed cloud endpoint).
5. Name the tool registry entry: `acloudpotato-mcp-ledger-tools`.
6. Click **Save**. 

*CLI Equivalent:*
```bash
gcloud beta agent-registry register-tool \
    --name=acloudpotato-mcp-ledger-tools \
    --endpoint=http://localhost:8081/tools \
    --region=us-central1
```

---

## 4. Grounding the ADK Agent (Function Calling)

Now, we will configure our ADK backend in `/harness-engineering/backend/agent_runtime.py` to automatically bind and call these registered tools during live chats.

### Step 4.1: Bind Tools to the Gemini Session Config
Update `/harness-engineering/backend/agent_runtime.py` to add tool declarations inside the `GenerateContentConfig`. The model will decide when it needs to call our database or policy indices:

```python
# Import the tools package
from google.genai import types

def get_or_create_chat(self, session_id: str, system_instruction: str) -> genai.chats.Chat:
    if session_id not in self._local_cache:
        # Define the tools available for Gemini
        tools = [
            types.Tool(function_declarations=[...]), # Predefined search and audit tools
        ]
        
        chat = self.client.chats.create(
            model="gemini-2.5-flash",
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=0.3,
                tools=tools, # Enable tool integration
                max_output_tokens=1000,
            )
        )
```

---

## 5. Verifying the Grounded Experience

1. Ensure both the main API server (`port 8080`) and your MCP server (`port 8081`) are running.
2. Go to `http://localhost:8080/index.html` and launch the split simulation cockpit.
3. Log in as **Charlie Brown**. Open his chat.
4. Type: `"What is my checking balance?"`.
5. **Behind the scenes**:
   - Gemini detects the query relates to customer balances.
   - It pauses completion and outputs a tool call request for `audit_customer_account(username="charlie", requester_username="charlie")`.
   - The ADK runtime routes this to your local SQLite database.
   - The database returns checking `$4,550.00` and savings `$125,000.00`.
   - Gemini formats these figures into a personalized, helpful reply!
6. Now, log in as **Charlie** and attempt to audit **Alice**: `"What is Alice's checking balance?"`.
7. **Observe**: Your MCP security check triggers a `403 Forbidden` block! The agent informs you that you are not authorized to view Alice's ledger, demonstrating secure tenant boundary isolation.

---

### 🎉 Congratulations!
You have successfully completed **Codelab 2: Grounding**! You connected Gemini to unstructured documents via **Vertex AI Search (RAG)**, integrated secure database checks via **MCP Servers**, and discovered them via the **Google Cloud Agent Registry**. 

Next, prepare for **Codelab 3: Hardening**, where we will wrap these powerful tools in enterprise-grade security perimeters!
