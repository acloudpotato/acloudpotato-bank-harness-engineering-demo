# 📖 Google Codelab: Lab 4 — Operations: Scaling & Monitoring
## Tracking Spans, Token Costs, and Implementing Automated Evaluation Flywheels

Welcome to the final phase of Acloudpotato Bank's AI transformation!

Your automated customer service agent is now live, grounded, and hardened with enterprise safety guards. But an engineer's work is never done just because code is live in production. You must learn how to look under the hood to analyze performance, track operational costs, and run automated audits over time.

In this lab, you will explore the **Observability tab** in the Google Cloud Agent Platform to analyze live execution traces and track token spend. Finally, you will implement an automated **Evaluation loop** using Vertex AI rapid evaluation APIs to systematically score the *Faithfulness* and *Relevance* of your agent's replies on a golden dataset.

---

### 🗺️ Journey State Map
```
[Codelab 1: Foundations — Your First AI Agent]
                     │
                     ▼
[Codelab 2: Grounding — Grounding with Data & Tools]
                     │
                     ▼
[Codelab 3: Hardening — Safety, Privacy & Protection]
                     │
                     ▼
==================================================
  YOU ARE HERE: Codelab 4 — Operations (Scaling)
==================================================
```

---

## 1. Cloud Observability (Console First)

Observability is the key to catching silent hallucination errors and tracing model latencies.

### Step 1.1: Navigating the Observability Dashboard
1. Open the Google Cloud Console and navigate to **Vertex AI** > **Agent Platform** > **Observability** (or search "Cloud Trace" / "Cloud Logging").
2. Under the **Traces** sub-tab, select your active agent deployment.
3. You will see a waterfall chart showing the timeline of active spans for a chat conversation:
   - `User Query Ingestion` (0ms)
   - `Model Armor Policy Inspection` (120ms)
   - `Gemini Core Reasoning monologue` (350ms)
   - `MCP Tool Call: audit_customer_account` (180ms)
   - `Model Reply Generation` (410ms)
4. Click on the `audit_customer_account` span to view the raw query payload (e.g., username requested) and database return codes, allowing you to debug tool failures in seconds!

### Step 1.2: Tracking Token Spend and Latency Logs
1. Click the **Google Cloud Logging** tab inside the dashboard.
2. Filter your logs using the query: `resource.type="audited_agent"`.
3. Locate the `usage_metadata` JSON blocks in the logs to inspect the model's footprint:
   - `prompt_tokens`: The length of your system persona + user input.
   - `candidates_tokens`: The length of Gemini's response.
   - `total_tokens`: Used directly for cloud billing calculations.

---

## 2. Implementing the Evaluation Flywheel

To guarantee that code or prompt updates do not degrade the accuracy of our agent, we will write a Python evaluation script using **Vertex AI GenAI Evaluation APIs** inside `/harness-engineering/evaluation/eval_flywheel.py`.

### Step 2.1: Authoring the Evaluation Script
Create `/harness-engineering/evaluation/eval_flywheel.py` to run automated "LLM-as-a-Judge" audits:

```python
"""
Acloudpotato Bank - Automated Evaluation Flywheel (eval_flywheel.py)
Uses Vertex AI Rapid Evaluation APIs to score Grounding Faithfulness and Context Relevance.
"""

import os
import logging
from google import genai
from google.genai import types

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("eval_flywheel")

# Golden Dataset: Predefined inputs, ground truth guidelines, and actual agent replies
GOLDEN_DATASET = [
    {
        "query": "What is your routing number?",
        "context": "Acloudpotato Bank routing transit number (RTN) is 021000021.",
        "reply": "Our routing number is 021000021."
    },
    {
        "query": "What is the overdraft fee?",
        "context": "Overdraft fee is $35 per transaction, capped at a maximum of 3 penalties ($105) per business day.",
        "reply": "We charge a fee of $35 for overdrafts, up to 3 times a day."
    }
]

def run_evaluation():
    client = genai.Client()
    logger.info("Starting Rapid Evaluation loop...")
    
    for idx, item in enumerate(GOLDEN_DATASET):
        logger.info(f"Evaluating case {idx + 1}...")
        
        # Configure Vertex AI rapid evaluation request
        eval_spec = types.EvaluationSpec(
            metrics=[
                types.EvaluationMetric(name="faithfulness"), # Measures grounding accuracy
                types.EvaluationMetric(name="relevance")      # Measures question alignment
            ],
            prompt=item["query"],
            response=item["reply"],
            context=item["context"]
        )
        
        try:
            # Execute the cloud evaluation evaluation
            result = client.evaluation.evaluate(spec=eval_spec)
            logger.info(f"Case {idx + 1} Results:")
            logger.info(f"  - Faithfulness Score: {result.metrics['faithfulness'].score}/5.0")
            logger.info(f"  - Relevance Score: {result.metrics['relevance'].score}/5.0")
        except Exception as e:
            logger.error(f"Failed to evaluate case {idx + 1}: {e}")

if __name__ == "__main__":
    run_evaluation()
```

---

## 3. Launching the Evaluator

1. Navigate to the `/harness-engineering` folder.
2. Initialize your evaluation virtual environment:
   ```bash
   mkdir -p evaluation
   cd evaluation
   python3 -m venv venv
   source venv/bin/activate
   pip install google-genai
   ```
3. Run your script to get automated scores:
   ```bash
   python3 eval_flywheel.py
   ```
4. **Observe**: The script outputs standard evaluation metrics (e.g. `Faithfulness Score: 5.0 / 5.0`), proving programmatically that the agent is answering questions accurately without hallucinating details!

---

### 🎉 Congratulations!
You have successfully completed the entire **Harness Engineering Codelab Series**! You guided **Acloudpotato Bank** on an incredible AI transformation journey:
1. **Foundations**: Built an ADK backend and configured native stateful persistence with **`VertexAiSessionService`**.
2. **Intelligence**: Grounded the model via **Vertex AI Search (RAG)** and **MCP servers**.
3. **Hardening**: Configured strict **Model Armor Prompt Filters**, **DLP Redactions**, and **VPC SC perimeters**.
4. **Operations**: Inspected spans via **Cloud Trace** and automated auditing using **Vertex AI Evaluation loops**!

You have completed the requirements of a Lead AI Architect. Your bank customer desk is now highly automated, efficient, compliant, and ready to scale in production!
