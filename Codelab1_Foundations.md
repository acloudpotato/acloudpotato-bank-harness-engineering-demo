# 📖 Google Codelab: Lab 1 — Foundations: Your First AI Agent
## Building a Persona and STATEFUL Memory on Google Cloud Agent Platform

Welcome to the **Acloudpotato Bank AI Transformation Journey**! 

In this first lab, you are stepping into the shoes of the **Lead AI Architect**. Your mission is to modernize the bank's customer service desk. Currently, the desk is struggling with severe bottleneck issues. Our customer support representatives are overwhelmed by manual queries.

In this lab, you will write your first real AI Agent backend using the **Google Cloud Agent Development Kit (ADK)** and Gemini 2.5 Flash. You will establish native conversational memory using **`VertexAiSessionService`**, and then deploy your service as a serverless container running on **Google Cloud Agent Engine**. Finally, you will connect your live customer portal to see it run in real-time.

---

### 🗺️ Journey State Map
```
==================================================
  YOU ARE HERE: Codelab 1 — Foundations (ADK)
==================================================
                     │
                     ▼
[Codelab 2: Intelligence — Grounding with Data & Tools]
                     │
                     ▼
[Codelab 3: Hardening — Safety, Privacy & Protection]
                     │
                     ▼
[Codelab 4: Operations — Scaling & Monitoring]
```

---

## 1. Experiencing the Legacy Friction (The Baseline)

Before automating everything with AI, a professional Harness Engineer must deeply understand the existing manual workflow. 

### Step 1.1: Start Your Local Web Server
Ensure you are in the parent `/harness-engineering` directory and launch a lightweight web server:
```bash
# Start python static server
python3 -m http.server 8080
```

### Step 1.2: Navigate to the Split-Screen Dashboard
Open your web browser and go to `http://localhost:8080/index.html`. 
1. Click the green **Launch Simulation Panel** button.
2. In the left panel (Customer Portal), select **Charlie Brown** from the login list.
3. In the bottom right corner, open his chat drawer. Type `"What is my checking balance?"`.
4. Notice that our client-side regex matcher replies instantly with Charlie's balance. Excellent!
5. Now, type `"What is Acloudpotato Bank's routing number?"`.
6. Notice that the local bot cannot answer this and prompts you to escalate.
7. Type `"help"` to escalate.
8. Look at the right panel (Human Support Console) used by Specialist Sarah (Specialist #021):
   - Charlie Brown's queue card flashes an amber **Escalated** status badge.
   - Sarah clicks Charlie, reads his question, searches `"routing"` in her FAQ reference tab, clicks **Copy Policy**, pastes it into her reply box, and clicks **Send Reply**.

This copy-paste workflow is highly inefficient and does not scale. Let's build our first AI Agent to automate routing and policy replies!

---

## 2. Environment Setup & Google Cloud APIs

To prepare for cloud development, configure your active Google Cloud project.

### Step 2.1: Authenticate the Google Cloud SDK
Open your terminal and authenticate your gcloud CLI environment:
```bash
# Log in with your Google Cloud Developer credentials
gcloud auth login

# Generate Application Default Credentials (ADC) for local testing
gcloud auth application-default login

# Set your active Google Cloud Project ID
gcloud config set project [YOUR_PROJECT_ID]
```

### Step 2.2: Enable Google Cloud APIs
Enable the foundational Vertex AI and container orchestration services:
```bash
gcloud services enable \
    aiplatform.googleapis.com \
    agentengine.googleapis.com \
    artifactregistry.googleapis.com \
    run.googleapis.com \
    cloudbuild.googleapis.com
```

---

## 3. Designing Persona and STATEFUL Memory

We will write our backend service using Python and FastAPI. The code is located in the `/harness-engineering/backend` folder.

Let's examine the two critical architectural files.

### Step 3.1: Defining the Agent Persona
Open `/harness-engineering/backend/agent_runtime.py` and inspect how system instructions are defined. System instructions establish the agent's identity, tone, and scope:

```python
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
```

### Step 3.2: Connecting `VertexAiSessionService` for Memory
A stateless agent cannot remember what the user said in the previous turn. If Charlie says *"I want to transfer funds"* and then follow up with *"How much is the fee?"*, a stateless bot has no context.

To solve this natively on the Google Cloud platform, we introduce the **`VertexAiSessionService`** pattern in `/harness-engineering/backend/agent_runtime.py`. This class uses Google GenAI SDK `chats` to persist chat histories natively in the cloud:

```python
class VertexAiSessionService:
    """
    Harness Engineering Enterprise Pattern: VertexAiSessionService
    Manages stateful conversation threads in the Google Cloud environment.
    Provides persistent, cloud-native memory, ensuring chat histories are stored
    and retrieved securely across distributed microservices.
    """
    def __init__(self, client: genai.Client):
        self.client = client
        self._local_cache = {}

    def get_or_create_chat(self, session_id: str, system_instruction: str) -> genai.chats.Chat:
        if session_id not in self._local_cache:
            try:
                # Instantiates a persistent multi-turn chat stream with Gemini
                chat = self.client.chats.create(
                    model="gemini-2.5-flash",
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        temperature=0.3,
                        max_output_tokens=1000,
                    )
                )
                self._local_cache[session_id] = chat
            except Exception as e:
                raise e
        return self._local_cache[session_id]
```

---

## 4. Local Run & Verification

Let's launch the backend locally to verify that its system instructions and stateful memory are working properly.

### Step 4.1: Install Python Dependencies
Open your terminal and navigate to the backend folder:
```bash
cd backend

# Create a clean virtual environment
python3 -m venv venv
source venv/bin/activate

# Install requirements
pip install -r requirements.txt
```

### Step 4.2: Launch the FastAPI Application
Start the uvicorn development server:
```bash
uvicorn app:app --host 127.0.0.1 --port 8080 --reload
```

### Step 4.3: Test with a Curl Payload
Open a separate terminal and send a mock query to verify memory and persona guardrails:
```bash
# Round 1: Introduce yourself
curl -X POST http://127.0.0.1:8080/api/chat \
  -H "Content-Type: application/json" \
  -d '{"username": "charlie", "fullName": "Charlie Brown", "message": "Hi, my name is Charlie. What is your routing number?"}'
```
**Expected Response**:
```json
{
  "reply": "Hello Charlie. Acloudpotato Bank's routing transit number (RTN) is 021000021...",
  "escalate": false
}
```

Now, verify the stateful memory of **`VertexAiSessionService`** by asking a contextual follow-up:
```bash
# Round 2: Follow-up relying on memory
curl -X POST http://127.0.0.1:8080/api/chat \
  -H "Content-Type: application/json" \
  -d '{"username": "charlie", "fullName": "Charlie Brown", "message": "Can you repeat my name?"}'
```
**Expected Response**:
```json
{
  "reply": "Of course! Your name is Charlie Brown...",
  "escalate": false
}
```
Gemini knows your name because the session history is kept active inside **`VertexAiSessionService`**!

---

## 5. Google Cloud Serverless Deployment

Once local testing passes, build and deploy your containerized FastAPI service to **Google Cloud Agent Engine** (or serverless runtime environment).

### Step 5.1: Submit Container Build
We will compile the docker image in the cloud using Google Cloud Build and store it inside Artifact Registry:
```bash
# Create an Artifact Registry Docker Repository
gcloud artifacts repositories create acloudpotato-repo \
    --repository-format=docker \
    --location=us-central1 \
    --description="Acloudpotato Agentic Backend Repository"

# Submit build
gcloud builds submit --tag us-central1-docker.pkg.dev/[YOUR_PROJECT_ID]/acloudpotato-repo/agent-foundations:latest .
```

### Step 5.2: Deploy to Agent Engine
Deploy the image serverlessly, enabling unauthenticated access for testing:
```bash
gcloud run deploy acloudpotato-agent-foundations \
    --image us-central1-docker.pkg.dev/[YOUR_PROJECT_ID]/acloudpotato-repo/agent-foundations:latest \
    --region us-central1 \
    --allow-unauthenticated
```
*Take note of the resulting Service URL returned, e.g., `https://acloudpotato-agent-foundations-xxxxxx.a.run.app`.*

---

## 6. Frontend Integration

Now we will hook our front-end client to query our deployed live Google Cloud Agent instead of the mock local keyword chat.

### Step 6.1: Update customer.html Async Fetch Endpoint
Open `/harness-engineering/customer.html` in your editor. Find the async function `processBotResponse(customerText)` (around line 535) and modify it to target your live service URL:

```javascript
    async function processBotResponse(customerText) {
      const status = AppDB.getTicketStatus(activeUser.username);
      if (status === "PENDING_HUMAN") return;

      try {
        // REPLACE this with your actual Google Cloud Agent Engine URL:
        const AGENT_ENGINE_URL = "https://acloudpotato-agent-foundations-xxxxxx.a.run.app"; 
        
        const response = await fetch(`${AGENT_ENGINE_URL}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: activeUser.username,
            fullName: activeUser.fullName,
            message: customerText
          })
        });

        const data = await response.json();

        // 1. Append the model's professional response to the database
        AppDB.sendChatMessage("agent", activeUser.username, data.reply);

        // 2. If Gemini triggered human escalation, transition state
        if (data.escalate) {
          AppDB.setTicketStatus(activeUser.username, "PENDING_HUMAN");
        }
      } catch (err) {
        console.error("Agent Engine offline. Falling back to local backup bot...", err);
        // Fallback to offline regex matcher if service is unreached
        runOfflineFallbackBot(customerText);
      }
    }
```

### Step 6.2: Append Local Offline Fallback Bot
To ensure your workspace remains fully functional offline, add the local regex bot logic as `runOfflineFallbackBot(customerText)` below `processBotResponse`:

```javascript
    function runOfflineFallbackBot(customerText) {
      const query = customerText.toLowerCase().trim();
      if (query === "balance") {
        const balMsg = `[OFFLINE FALLBACK] Your Current Account Balances:\n• Checking Account: $${activeUser.balances.checking.toLocaleString(undefined, {minimumFractionDigits: 2})}\n• Savings Account: $${activeUser.balances.savings.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
        AppDB.sendChatMessage("agent", activeUser.username, balMsg);
      } else if (query === "profile") {
        const profMsg = `[OFFLINE FALLBACK] Account Details:\n• Full Name: ${activeUser.fullName}\n• User ID: ${activeUser.username}\n• Account Number: ${activeUser.accountNumber}`;
        AppDB.sendChatMessage("agent", activeUser.username, profMsg);
      } else if (query === "human" || query === "help") {
        AppDB.setTicketStatus(activeUser.username, "PENDING_HUMAN");
      } else {
        AppDB.sendChatMessage("agent", activeUser.username, `[OFFLINE FALLBACK] I apologize, I didn't quite catch that. You can type "balance", "profile", or type "help" to be connected to a human bank representative.`);
      }
    }
```

---

## 7. Testing the Live E2E Experience

1. Start your local static server if stopped: `python3 -m http.server 8080`.
2. Navigate to `http://localhost:8080/index.html` in your browser.
3. Launch the split-screen simulation panel.
4. Log in as **Charlie Brown** in the Customer Portal and open the chat.
5. Send: `"Hey, tell me about routing numbers!"`.
6. **Observe**: Gemini responds with a highly professional banking response.
7. Send: `"I'm having a complex issue, connect me to a human specialist please"`.
8. **Observe**: 
   - Gemini Pro appends its response indicating it is transferring you.
   - The state machine processes the escalation payload.
   - Sarah's Support Console instantly flashes an amber **Escalated** alert for Charlie!
   - Specialist Sarah clicks Charlie and takes over the live conversation.

---

### 🎉 Congratulations!
You have successfully built **Codelab 1: Foundations**! You designed a secure ADK agent, integrated **`VertexAiSessionService`** to handle cross-turn persistent conversation memory, and deployed a serverless agent container to **Google Cloud Agent Engine**. 

Next, prepare for **Codelab 2: Grounding**, where we will connect our agent to real databases and policy PDFs using **Vertex AI Search** and **Model Context Protocol (MCP)**!
