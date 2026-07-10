/**
 * Shared JavaScript Logic Platform (app.js)
 * High-performance mock database, state tracker, and cross-tab synchronization engine
 * for the Acloudpotato Dual-View Chat Lab.
 */

// Initial Seed Databases
const DEFAULT_USERS_DB = {
  "alice": {
    username: "alice",
    fullName: "Alice Vance",
    accountNumber: "3051-9981-4201",
    balances: { savings: 248310.82, checking: 12450.15 },
    transactions: [
      { id: "tx-a1", date: "2026-07-01", desc: "Google Cloud Platform Subscription", amount: -450.00, type: "withdrawal" },
      { id: "tx-a2", date: "2026-07-02", desc: "Premium Inbound Wire Settlement", amount: 15000.00, type: "deposit" },
      { id: "tx-a3", date: "2026-07-03", desc: "Acloudpotato Stock Dividend Pay", amount: 1250.00, type: "deposit" },
      { id: "tx-a4", date: "2026-07-03", desc: "Manhattan Private Equity Fund Transfer", amount: -8500.00, type: "withdrawal" }
    ],
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120"
  },
  "bob": {
    username: "bob",
    fullName: "Bob Marley",
    accountNumber: "4092-1102-3349",
    balances: { savings: 82450.50, checking: 8290.80 },
    transactions: [
      { id: "tx-b1", date: "2026-06-25", desc: "SBA Commercial Loan Disbursal", amount: 50000.00, type: "deposit" },
      { id: "tx-b2", date: "2026-06-27", desc: "Underwriting Assessment Service Fee", amount: -250.00, type: "withdrawal" },
      { id: "tx-b3", date: "2026-06-29", desc: "Soundstage Equipment Lease", amount: -1500.00, type: "withdrawal" },
      { id: "tx-b4", date: "2026-06-30", desc: "Vanguard Corporate ETF Purchase", amount: -5000.00, type: "withdrawal" }
    ],
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120"
  },
  "charlie": {
    username: "charlie",
    fullName: "Charlie Brown",
    accountNumber: "5521-8841-9902",
    balances: { savings: 1250000.00, checking: 45550.00 },
    transactions: [
      { id: "tx-c1", date: "2026-06-15", desc: "Strategic Merger Escrow Reserve Deposit", amount: 250000.00, type: "deposit" },
      { id: "tx-c2", date: "2026-06-20", desc: "Peanuts Global Syndicate Royalty Pay", amount: 45000.00, type: "deposit" },
      { id: "tx-c3", date: "2026-06-24", desc: "Snoopy Aviation Kennel Hangar Lease", amount: -12500.00, type: "withdrawal" },
      { id: "tx-c4", date: "2026-06-28", desc: "Red Baron Liability Insurance Settlement", amount: -2500.00, type: "withdrawal" }
    ],
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120"
  },
  "abhi": {
    username: "abhi",
    fullName: "Abhishek Sharma",
    accountNumber: "8940-2101-5532",
    balances: { savings: 142800.00, checking: 25450.75 },
    transactions: [
      { id: "tx-r1", date: "2026-07-01", desc: "Zero-Trust Security Consultancy Fee", amount: 8500.00, type: "deposit" },
      { id: "tx-r2", date: "2026-07-02", desc: "VPC Cloud Sandbox Infrastructure Setup", amount: -1250.00, type: "withdrawal" },
      { id: "tx-r3", date: "2026-07-03", desc: "Starlette Secure Micro-services Audit", amount: -450.00, type: "withdrawal" }
    ],
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120"
  }
};

const DEFAULT_FAQ_DB = [
  {
    topic: "Wire Transfers & High-Risk Holds",
    keywords: ["wire", "transfer", "domestic", "international", "fee", "limit", "hold", "freeze", "large"],
    content: "Any peer-to-peer or outbound wire transfer above $10,000 is marked HIGH-RISK and FROZEN automatically under directive APB-HITL-SEC-10. Standard domestic wire fee is $15. Funds will be held for 24-48 hours until a physical signature is captured and manually verified by a controller. (In Phase 1, Lab 4 implements automated Cryptographic HITL holds to resolve this in 3 seconds securely)."
  },
  {
    topic: "Classified Gated Strategy Files (ABAC)",
    keywords: ["classified", "merger", "file", "blueprint", "security", "clearance", "gate", "abac"],
    content: "Accessing sensitive strategic files such as 'merger_blueprint_2026.pdf' requires explicit CLASSIFIED security clearance. Support agents must manually inspect the customer's attributes, check their ID badge on paper, and log the event. (In Phase 1, Lab 6 automates this using attribute-based access control gaters directly in the API layer)."
  },
  {
    topic: "Credit Limit Assessments & Underwriting",
    keywords: ["credit", "score", "loan", "underwrite", "underwriting", "assessment", "limit", "apply"],
    content: "Commercial or retail business loan requests above $10,000 must undergo manual underwriting audits. Agents must manually calculate debt-to-income metrics and inspect core ledgers. Standard processing takes 3-5 business days. (In Phase 1, Lab 5 automates this via federated JSON-RPC 2.0 Agent-to-Agent credit underwriting delegations)."
  },
  {
    topic: "PII Security & Model Armor DLP",
    keywords: ["pii", "personal", "email", "ssn", "aadhaar", "id", "mask", "dlp", "shield", "armor"],
    content: "Under zero-trust policies, support specialists must never copy, paste, or store raw customer PII (including SSN, Aadhaar card numbers, or unmasked emails) in chat logs. If a customer sends PII, agents must manually rewrite or delete it. (In Phase 1, Lab 8 automates this via real-time Vertex AI Model Armor DLP input filtering and output masking)."
  },
  {
    topic: "Routing Transit Number (RTN)",
    keywords: ["routing", "transit", "number", "rtn", "branch", "aba"],
    content: "Acloudpotato Bank routing transit number (RTN) is 021000021 (New York processing branch)."
  }
];

// Helper to initialize databases in localStorage
function initializeDatabases() {
  if (!localStorage.getItem("acloudpotato_users_db")) {
    localStorage.setItem("acloudpotato_users_db", JSON.stringify(DEFAULT_USERS_DB));
  }
  if (!localStorage.getItem("acloudpotato_faq_db")) {
    localStorage.setItem("acloudpotato_faq_db", JSON.stringify(DEFAULT_FAQ_DB));
  }
  if (!localStorage.getItem("acloudpotato_chat_database")) {
    localStorage.setItem("acloudpotato_chat_database", JSON.stringify([]));
  }
  if (!localStorage.getItem("acloudpotato_tickets")) {
    localStorage.setItem("acloudpotato_tickets", JSON.stringify({
      "alice": "IDLE",
      "bob": "IDLE",
      "charlie": "IDLE",
      "abhi": "IDLE"
    }));
  }
}

// Ensure database setup on load
initializeDatabases();

// Database Query APIs
const AppDB = {
  getUsers() {
    return JSON.parse(localStorage.getItem("acloudpotato_users_db")) || DEFAULT_USERS_DB;
  },

  getUser(username) {
    // 💡 EDUCATIONAL PREVIEW: In Milestone 1, we query a simple local localStorage database.
    // 🚀 MILESTONE 2: When we build our AI agent, we will define a "Database Tool" that allows the 
    // Agent to perform structured API lookups to fetch live customer telemetry programmatically.
    const users = this.getUsers();
    return users[username] || null;
  },

  getFAQ() {
    return JSON.parse(localStorage.getItem("acloudpotato_faq_db")) || DEFAULT_FAQ_DB;
  },

  searchFAQ(query) {
    const faq = this.getFAQ();
    if (!query) return faq;
    const lowerQuery = query.toLowerCase().trim();
    // 💡 EDUCATIONAL PREVIEW: This local regex-style array filter is our manual search baseline.
    // 🚀 MILESTONE 2: We will connect this policy reference base to Vertex AI Agent Search, 
    // empowering our Agent to perform semantic searches and RAG queries instantly!
    return faq.filter(item => 
      item.topic.toLowerCase().includes(lowerQuery) || 
      item.keywords.some(kw => kw.toLowerCase().includes(lowerQuery)) ||
      item.content.toLowerCase().includes(lowerQuery)
    );
  },

  // Active Chats Logic (synchronized cross-tabs)
  getChatMessages() {
    return JSON.parse(localStorage.getItem("acloudpotato_chat_database")) || [];
  },

  sendChatMessage(sender, username, text) {
    const messages = this.getChatMessages();
    const newMessage = {
      id: "msg-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      sender: sender, // "customer" | "agent" | "system"
      username: username,
      text: text,
      timestamp: Date.now()
    };
    messages.push(newMessage);
    localStorage.setItem("acloudpotato_chat_database", JSON.stringify(messages));
    
    // Dispatch a storage event manually to notify the active window immediately
    window.dispatchEvent(new Event("storage_local_update"));
    return newMessage;
  },

  // Ticket Escalation Logic
  getTickets() {
    return JSON.parse(localStorage.getItem("acloudpotato_tickets")) || {};
  },

  setTicketStatus(username, status) {
    const tickets = this.getTickets();
    tickets[username] = status; // "IDLE" | "PENDING_HUMAN" | "RESOLVED"
    localStorage.setItem("acloudpotato_tickets", JSON.stringify(tickets));
    
    // Log a silent system notification inside chat context if state transitions to PENDING_HUMAN
    if (status === "PENDING_HUMAN") {
      this.sendChatMessage("system", username, "🚨 Ticket escalated. Connecting to support agent Sarah...");
    } else if (status === "RESOLVED") {
      this.sendChatMessage("system", username, "✅ Ticket resolved. Thank you for banking with Acloudpotato.");
    }
    
    window.dispatchEvent(new Event("storage_local_update"));
  },

  getTicketStatus(username) {
    return this.getTickets()[username] || "IDLE";
  },

  clearChat(username) {
    let messages = this.getChatMessages();
    messages = messages.filter(msg => msg.username !== username);
    localStorage.setItem("acloudpotato_chat_database", JSON.stringify(messages));
    window.dispatchEvent(new Event("storage_local_update"));
  },

  resetAll() {
    localStorage.removeItem("acloudpotato_users_db");
    localStorage.removeItem("acloudpotato_faq_db");
    localStorage.removeItem("acloudpotato_chat_database");
    localStorage.removeItem("acloudpotato_tickets");
    initializeDatabases();
    window.dispatchEvent(new Event("storage_local_update"));
  }
};
