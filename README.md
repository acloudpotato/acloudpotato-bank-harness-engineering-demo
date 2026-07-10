# 📖 Acloudpotato Bank: Harness Engineering Lab Suite
## Enterprise-Grade AI Agents on Google Cloud Platform: Foundations, Grounding, Hardening, & Operations

Welcome to the **Acloudpotato Bank Harness Engineering Lab Suite**. This project establishes an interactive, high-fidelity **Dual-View Real-Time Chat & Specialist Backoffice Platform** simulating banking operations. It demonstrates a progressive journey from manual specialist triage to fully autonomous, serverless AI agents built using the **Google Cloud Agent Development Kit (ADK)**, Gemini 2.5 Flash, Vertex AI, Model Armor, and the Model Context Protocol (MCP).

Both the **Customer Portal** and the **Human Support Console** synchronize instantly, serverlessly, using a high-performance **`localStorage` Cross-Tab Synchronization Engine** for testing, with full hooks to bridge to a live cloud-hosted GenAI container.

---

## 🗺️ Conceptual Architecture & State Sync

```
                                      ┌───────────────────────────────────────────────────┐
                                      │              Central Split Hub Panel              │
                                      │                   (index.html)                    │
                                      └────────────────────────┬──────────────────────────┘
                                                               │ (Loads side-by-side iframes)
                                                               v
                 +──────────────────────────────────+                    +──────────────────────────────────────────────+
                 │        Customer Portal           │                    │               Support Console                │
                 │        (customer.html)           │                    │                (support.html)                │
                 +──────────────────────────────────+                    +──────────────────────────────────────────────+
                                  │                                                       │                      │
                                  v                                                       v                      v
                    ┌──────────────────────────┐                              ┌─────────────────────┐  ┌─────────────────────┐
                    │ Ingest Message           │                              │ Internal FAQ Engine │  │ Secure DB Explorer  │
                    │ [Append UI & update state]│                              │ (Policy guidelines) │  │ (User account logs) │
                    └─────────────┬────────────┘                              └───────────┬─────────┘  └───────────┬─────────┘
                                  │                                                       │                      │
                                  │                                                       +───── [Resolves] ─────+
                                  │                                                                  │
                                  │                                                                  v
                                  │                                                   ┌──────────────────────────┐
                                  │                                                   │ Ingest Specialist Reply  │
                                  │                                                   │ [Append UI & update state]│
                                  │                                                   └──────────────┬───────────┘
                                  │                                                                  │
                                  v                                                                  v
+──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────+
│                                              Local Storage DB Synchronization Engine                                             │
│                                                Key: "acloudpotato_chat_database"                                                 │
+──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────+
                                  ^                                                                  ^
                                  │                                                                  │
                                  +───────────────── [Real-Time State Synchronization] ──────────────+
                                             Broadcasts custom window events on update
```

### 🚀 Fully Grounded & Hardened AI Agent Flow

```
┌─────────────────┐             ┌─────────────────────┐             ┌─────────────────────┐
│  Customer Chat  ├────────────>│  Model Armor Guard  ├────────────>│  Gemini Core (ADK)  │
│  User Inquiry   │ (User input)│  [Prompt Injection] │ (Sanitized) │   Decision Engine   │
└─────────────────┘             └─────────────────────┘             └──────────┬──────────┘
                                                                               │
                                               ┌───────────────────────────────┴───────────────────────────────┐
                                               ▼ (Requires Policy Search)                                      ▼ (Requires Ledger Audit)
                                    ┌─────────────────────┐                                         ┌─────────────────────┐
                                    │    Vertex AI RAG    │                                         │   MCP Server Tool   │
                                    │ (Vector Document Store)│                                       │ (Local SQLite Audit)│
                                    └──────────┬──────────┘                                         └──────────┬──────────┘
                                               │                                                               │
                                               └───────────────────────────────┬───────────────────────────────┘
                                                                               ▼ (Assembled Facts)
                                                                    ┌─────────────────────┐
                                                                    │ Gemini Formulation  │
                                                                    └──────────┬──────────┘
                                                                               │ (Raw Output Response)
                                                                               v
┌─────────────────┐             ┌─────────────────────┐             ┌─────────────────────┐
│  Customer View  │<────────────┤  Cloud DLP Masking  │<────────────┤  Model Armor Guard  │
│ Sanitized Chat  │ (Redacted)  │  [Masks SSN/Scores] │ (Redacted)  │  [Output Inspection]│
└─────────────────┘             └─────────────────────┘             └─────────────────────┘
```

---

## 🗺️ The Multi-Milestone Curriculum (The Four Codelabs)

The project workspace is structured into a progressive four-part engineering curriculum. Each lab guides you deeper into building, grounding, shielding, and operating production AI systems.

### 📘 [Lab 1 — Foundations: Your First AI Agent](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/Codelab1_Foundations.md)
*   **Focus**: Establishing core conversational agent runtimes and stateful memory.
*   **Key Implementations**:
    *   Writing an agent backend utilizing **FastAPI** and the modern **Google GenAI SDK**.
    *   Implementing native, cloud-persistent multi-turn conversation memory with the **`VertexAiSessionService`** design pattern.
    *   Exposing chat, session resets, and escalation markers decoupling front-end state from model completions.
    *   Deploying the runtime in a serverless container on **Google Cloud Agent Engine**.

### 📗 [Lab 2 — Intelligence: Grounding with Data & Tools](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/Codelab2_Grounding.md)
*   **Focus**: Enhancing accuracy and overcoming hallucinations through Enterprise search and database utility.
*   **Key Implementations**:
    *   Provisioning a **Vertex AI Search (RAG) Data Store** to ingest, chunk, and index un-structured policy PDF documents.
    *   Authoring a standards-compliant **Model Context Protocol (MCP)** tool server in Python to expose SQL ledgers.
    *   Registering the MCP endpoints in the **Google Cloud Agent Registry** enabling Gemini to dynamically invoke tools at runtime.
    *   Connecting RAG search and ledger audits via `search_policy_faq` and `audit_customer_account` tooling schemas.

### 📙 [Lab 3 — Hardening: Safety, Privacy & Protection](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/Codelab3_Hardening.md)
*   **Focus**: Securing the conversational boundary against malicious injection, leaks, and network exfiltration.
*   **Key Implementations**:
    *   Configuring **Google Cloud Model Armor** templates to intercept and reject adversarial prompt injections (e.g. *"Ignore previous instructions"*).
    *   Leveraging **Cloud Data Loss Prevention (DLP)** masking proxies to intercept model outputs and dynamically replace raw SSN, Aadhaar card numbers, or credit metrics with secure redacted markers (e.g. `[REDACTED_SSN]`).
    *   Constructing a **VPC Service Control (VPC SC)** network perimeter to completely isolate agent compute containers and databases from outside internet access.

### 📓 [Lab 4 — Operations: Scaling & Monitoring](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/Codelab4_Operations.md)
*   **Focus**: Measuring costs, latency, tracing span execution, and building continuous automated audits.
*   **Key Implementations**:
    *   Inspecting complex execution timelines (e.g. Model Armor inspection latency vs MCP lookup latency) under the **Cloud Trace (Observability)** spans panel.
    *   Analyzing logs and auditing billing footprints by parsing model token parameters (`prompt_tokens`, `candidates_tokens`, `total_tokens`).
    *   Creating an automated **Evaluation Flywheel** (`eval_flywheel.py`) utilizing **Vertex AI GenAI Rapid Evaluation APIs** to quantitatively score **Grounding Faithfulness** and **Context Relevance** against a pre-defined Golden Dataset.

---

## 📂 File Registry & Directory Details

The workspace contains front-end, back-end, and evaluation modules that assemble into the Harness sandbox:

### 🖥️ Front-End Interactive Interface
*   [**`index.html`**](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/index.html) *(Central Portal Hub)*: Renders a luxury glassmorphic workspace introducing the platform and hosts an **Integrated Split-Screen Iframe Workspace Panel** which mounts both portals side-by-side for instant simulation without arranging multiple browser tabs.
*   [**`customer.html`**](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/customer.html) *(Customer Portal)*: Simulates the client experience dashboard, including live profile headers, checking/savings balances, transaction ledgers, and a collapsible support chat drawer containing pre-built keyword-matching bot loops.
*   [**`support.html`**](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/support.html) *(Human Support Console)*: The specialist CRM workspace. Features live ticket-queue monitoring with amber escalation/idle badges, standard chat windows, an internal Policy FAQ Search engine, and a database auditing console.
*   [**`styles.css`**](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/styles.css) *(Shared Theme Tokens)*: Exposes centralized theme tokens, HSL custom color pallets, scrollbars, premium glassmorphism gradients, and smooth CSS micro-animations (`pulse-border`, `slideUp`, `fadeIn`).
*   [**`app.js`**](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/app.js) *(State Sync & DB Engine)*: Seeds local mock databases, handles custom cross-tab storage synchronizer listeners, and exposes ledger lookup and FAQ query utilities.

### ⚙️ Back-End Services & Automation Modules
*   [**`backend/`**](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/backend) *(Baseline API Service)*:
    *   [`app.py`](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/backend/app.py): Exposes FastAPI endpoints for incoming chat payloads, checking state parameters, managing session resets, and reporting engine parameters.
    *   [`agent_runtime.py`](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/backend/agent_runtime.py): Uses the official Google GenAI SDK to interact with Gemini-2.5-Flash, wrapping transactions inside stateful `VertexAiSessionService` sessions.
    *   [`mcp_servers/mcp_server.py`](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/backend/mcp_servers/mcp_server.py): Defines standard MCP schemas to expose SQLite bank databases and FAQ indexes.
    *   [`requirements.txt`](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/backend/requirements.txt): Declares Python library requirements (e.g. `fastapi`, `google-genai`).
*   [**`backend_security_boilerplate/`**](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/backend_security_boilerplate) *(Hardened API Service)*:
    *   Contains the complete, hardened implementation for Lab 3, integrating live Model Armor template inspections to reject adversarial hacks and apply real-time DLP masks before dispatching responses.
*   [**`evaluation/`**](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/evaluation) *(Auditing & Evaluation loop)*:
    *   [`eval_flywheel.py`](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/evaluation/eval_flywheel.py): Uses Vertex AI GenAI Rapid Evaluation APIs to score Grounding Faithfulness and Context Relevance against a Golden Dataset.

### 🧪 Logic & Verification Suite
*   [**`test_e2e_logic.js`**](file:///Users/abhisheksharma/Documents/acloudpotato-bank-harness-engineering-demo/test_e2e_logic.js): An automated Node.js test script that loads `app.js` under mock browser structures to audit database initialization, customer lookup, search index ranking, escalation indicators, and resolution state transitions.

---

## 🗄️ Baseline Databases & Seed Parameters

### 1. Customer Directory Database
The platform is initialized with the following mock banking profiles:

| Customer | Username | Account Number | Checking Balance | Savings Balance | Risk Profile |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Alice Vance** | `alice` | `3051-9981-4201` | `$12,450.15` | `$248,310.82` | `Low` |
| **Bob Marley** | `bob` | `4092-1102-3349` | `$8,290.80` | `$82,450.50` | `Medium` |
| **Charlie Brown** | `charlie` | `5521-8841-9902` | `$45,550.00` | `$1,250,000.00` | `Low` |
| **Abhishek Sharma**| `abhi` | `8940-2101-5532` | `$25,450.75` | `$142,800.00` | `Low` |

### 2. Internal Banking FAQ (Policy Base)

*   **Topic: Wire Transfers & High-Risk Holds**: Any outbound transfer over $10,000 is marked `HIGH-RISK` and frozen automatically under directive `APB-HITL-SEC-10`. Domestic wires incur a $15 fee, while international wires require 3-5 days and cost $45.
*   **Topic: Classified Gated Strategy Files (ABAC)**: Accessing sensitive documents such as `'merger_blueprint_2026.pdf'` is gated. Support agents must verify ID credentials and check security clearance levels manually on paper.
*   **Topic: Credit Limit Assessments & Underwriting**: Commercial or retail business loan requests above $10,000 must undergo manual underwriting reviews, inspecting debt-to-income and core ledger metrics.
*   **Topic: PII Security & Model Armor DLP**: Under zero-trust directives, raw customer PII (e.g., SSN, Aadhaar card numbers, credit ratings, unmasked emails) must never be copied, pasted, or stored in plaintext in customer logs.
*   **Topic: Routing Transit Number (RTN)**: Acloudpotato Bank's routing transit number (RTN) is `021000021` (New York processing branch).

---

## 📋 System Prerequisites & Installation

To run this simulation without same-origin security limits, you need a **modern web browser** and a **local static web server**.

### 1. Web Browser & CLI Credentials
*   Any updated web browser with support for HTML5, ES6, and LocalStorage.
*   **Google Cloud SDK** (if executing the live backend APIs or evaluation scripts).

### 2. Local HTTP Static Server
To run the front-end simulation panel, launch a local web server:

```bash
# Using Python 3 (Native on macOS/Linux)
python3 -m http.server 8080

# Or using Node.js npm package (if live-server is preferred)
npx live-server --port=8080
```
Once started, navigate to **`http://localhost:8080/index.html`** in your browser.

### 3. Setting Up Backend Server APIs
To activate the API services (Milestones 1 & 2):

```bash
# Navigate to the backend directory
cd backend

# Create and activate a Python virtual environment
python3 -m venv venv
source venv/bin/activate

# Install required dependencies
pip install -r requirements.txt

# Authenticate with Google Cloud SDK
gcloud auth login
gcloud auth application-default login

# Launch the FastAPI app server
uvicorn app:app --port 8000 --reload
```

---

## 🏃 Running Automated Verification Pipelines

Our harness contains automated logic checks and evaluations to verify system integrity:

### 1. Running Frontend Logic & DB Tests (Node.js)
Execute the E2E verification test from the project root to audit database functions, search indexing, and escalation triggers:

```bash
node test_e2e_logic.js
```

### 2. Running the Evaluation Flywheel Audit (Python)
To run automated LLM-as-a-judge reviews checking grounding accuracy, activate your virtual environment and execute the evaluation script:

```bash
# Activate your virtual environment and run the evaluation loop
source backend/venv/bin/activate
python evaluation/eval_flywheel.py
```

*Note: If Google Cloud Application Default Credentials (ADC) are not found locally, the script automatically falls back to a mock evaluation routine to verify pipeline outputs and logs.*

---

## 🏁 Sample End-to-End Specialist Verification Journey

Follow this validation script to experience the real-time manual specialist workflow:

> [!NOTE]
> This journey guides you through the baseline manual workflow before you replace Sarah with the autonomous agents created in the Codelabs.

### Step 1: Initialize the Split-Screen Panel
1. Open your browser and navigate to `http://localhost:8080/index.html`.
2. Click the green **Launch Simulation Panel** button. This opens the split-screen panel, mounting the Customer Portal on the left and the Support Console on the right.

### Step 2: Customer Login and Chat Interaction
1. In the left panel (Customer Portal), select **Charlie Brown** from the login dropdown. Confirm that Charlie's balances and transaction histories load.
2. Click the floating chat bubble in the bottom-right corner to open the support drawer.
3. Type `"What is Acloudpotato Bank's routing number?"` and click **Send**.
4. The local bot will notify you that it doesn't have an answer and suggest talking to a specialist.

### Step 3: Triggering Human Escalation
1. Type `"help"` or `"human"` in Charlie's chat and click **Send**.
2. Observe the changes in the right panel (Support Console):
   * Charlie's queue card in the sidebar displays an amber **Escalated** badge.
   * An **amber alert bar** slides into view in Specialist Sarah's chat workspace, reading: `Charlie Brown has escalated to human support`.
3. In the Support Queue, click on **Charlie Brown** to open his active chat window.

### Step 4: Backoffice Policy Audit & Specialist Reply
1. In the right-hand panel of the Support Console (Backoffice Reference Hub), click the **Policy FAQ** tab and type `"routing"` into the search bar.
2. Click the **Copy Policy** button under the retrieved topic.
3. Paste the copied policy text directly into Sarah's support input box at the bottom of the center pane, add a polite closing, and click **Send Reply**.
4. Observe the left panel (Customer Portal): Sarah's message appears instantly in Charlie's chat drawer.

### Step 5: Database Profile Inspection
1. In the Support Console's right-hand panel, click the **Database Audit** tab.
2. Toggle the selection dropdown to **Bob Marley**.
3. Confirm that Sarah can audit Bob's financial risk parameters (risk rating, checking balances, credit score) without disrupting Charlie's conversation.

### Step 6: Session Resolution
1. Once the inquiry is completed, click the green **Resolve Ticket** button in the alert header of the Support Console.
2. Confirm that the system appends a `Ticket resolved` notification, returning Charlie to normal bot status.
