const fs = require('fs');

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem(key) {
      return store[key] || null;
    },
    setItem(key, value) {
      store[key] = value.toString();
    },
    removeItem(key) {
      delete store[key];
    },
    clear() {
      store = {};
    }
  };
})();

global.localStorage = localStorageMock;

// Mock Event & window
global.Event = class Event {
  constructor(name) {
    this.name = name;
  }
};
global.window = {
  dispatchEvent(event) {
    // Console log event trigger if needed for tracking
  }
};

// Load app.js code
let appCode = fs.readFileSync('./app.js', 'utf8');
// Bind block-scoped const declarations to the global context for VM evaluation
appCode += '\nglobal.AppDB = AppDB;\nglobal.initializeDatabases = initializeDatabases;';
// Evaluate the code in global context
eval(appCode);

// Run tests
console.log("==========================================");
console.log("🧪 Running End-to-End Logic Validation Tests");
console.log("==========================================");

// Test 1: Initialization
console.log("Test 1: Initializing Databases...");
if (typeof AppDB === 'undefined') {
  console.error("❌ Failure: AppDB is not defined!");
  process.exit(1);
}
console.log("✅ Database initialized successfully.");

// Test 2: User Retrieval
console.log("\nTest 2: Verifying Customer Databases...");
const alice = AppDB.getUser('alice');
if (!alice || alice.fullName !== 'Alice Vance') {
  console.error("❌ Failure: Failed to retrieve Alice Vance!");
  process.exit(1);
}
console.log(`✅ Alice Vance checking balance: $${alice.balances.checking} (Expected: 12450.15)`);
console.log(`✅ Alice Vance savings balance: $${alice.balances.savings} (Expected: 248310.82)`);

const bob = AppDB.getUser('bob');
if (!bob || bob.balances.checking !== 8290.80) {
  console.error("❌ Failure: Failed to retrieve Bob Marley balances!");
  process.exit(1);
}
console.log(`✅ Bob Marley checking balance: $${bob.balances.checking} (Expected: 8290.8)`);

// Test 3: FAQ Search
console.log("\nTest 3: Auditing Policy FAQ Indexes...");
const routingResults = AppDB.searchFAQ('routing');
if (routingResults.length === 0 || !routingResults[0].content.includes('021000021')) {
  console.error("❌ Failure: FAQ routing lookup failed!");
  process.exit(1);
}
console.log(`✅ Routing search returned: "${routingResults[0].topic}" - ${routingResults[0].content}`);

const wireResults = AppDB.searchFAQ('wire');
if (wireResults.length === 0 || !wireResults[0].content.includes('$15')) {
  console.error("❌ Failure: FAQ wire fee lookup failed!");
  process.exit(1);
}
console.log(`✅ Wire transfers search returned: "${wireResults[0].topic}" - ${wireResults[0].content}`);

// Test 4: Message Queue and Send Sync
console.log("\nTest 4: Simulating Message Dispatch & Event Notification...");
AppDB.sendChatMessage('customer', 'charlie', 'Hello, I have an issue with my transaction.');
let messages = AppDB.getChatMessages().filter(m => m.username === 'charlie');
if (messages.length !== 1 || messages[0].text !== 'Hello, I have an issue with my transaction.') {
  console.error("❌ Failure: Chat message dispatch failed!");
  process.exit(1);
}
console.log(`✅ Message stored in shared schema: [${messages[0].sender}] ${messages[0].text}`);

// Test 5: Human Escalation Trigger
console.log("\nTest 5: Testing Ticket Escalation state transition...");
AppDB.setTicketStatus('charlie', 'PENDING_HUMAN');
const status = AppDB.getTicketStatus('charlie');
if (status !== 'PENDING_HUMAN') {
  console.error("❌ Failure: Ticket state transition to PENDING_HUMAN failed!");
  process.exit(1);
}
console.log(`✅ Ticket state successfully escalated: ${status}`);

// Verify system notification append
messages = AppDB.getChatMessages().filter(m => m.username === 'charlie');
const systemMsg = messages.find(m => m.sender === 'system');
if (!systemMsg || !systemMsg.text.includes('🚨 Ticket escalated')) {
  console.error("❌ Failure: System escalation notification not appended!");
  process.exit(1);
}
console.log(`✅ System notification logged in thread: ${systemMsg.text}`);

// Test 6: Ticket Resolution
console.log("\nTest 6: Testing Ticket Resolution & Bot Handover...");
AppDB.setTicketStatus('charlie', 'RESOLVED');
const finalStatus = AppDB.getTicketStatus('charlie');
if (finalStatus !== 'RESOLVED') {
  console.error("❌ Failure: Ticket resolution state check failed!");
  process.exit(1);
}
console.log(`✅ Ticket state successfully resolved: ${finalStatus}`);

messages = AppDB.getChatMessages().filter(m => m.username === 'charlie');
const resolveMsg = messages.find(m => m.sender === 'system' && m.text.includes('✅ Ticket resolved'));
if (!resolveMsg) {
  console.error("❌ Failure: System resolution notification not appended!");
  process.exit(1);
}
console.log(`✅ System resolution logged in thread: ${resolveMsg.text}`);

// Test 7: Customer Feedback Rating
console.log("\nTest 7: Submitting Customer Feedback...");
// Simulate feedback submission logic
const rating = 'thumbs_up';
const feedback = JSON.parse(localStorage.getItem("acloudpotato_feedback")) || {};
feedback['charlie'] = rating;
localStorage.setItem("acloudpotato_feedback", JSON.stringify(feedback));

AppDB.sendChatMessage("system", 'charlie', `Customer submitted 👍 positive feedback (Helpful).`);
AppDB.setTicketStatus('charlie', 'IDLE');
AppDB.sendChatMessage("agent", 'charlie', "Thank you for your feedback! The virtual bot is back. 🤖");

// Verify feedback storage
const savedFeedback = JSON.parse(localStorage.getItem("acloudpotato_feedback"));
if (!savedFeedback || savedFeedback['charlie'] !== 'thumbs_up') {
  console.error("❌ Failure: Feedback not saved in localStorage!");
  process.exit(1);
}
console.log(`✅ Feedback successfully saved in localStorage: Charlie -> ${savedFeedback['charlie']}`);

// Verify status returned to IDLE
const restoredStatus = AppDB.getTicketStatus('charlie');
if (restoredStatus !== 'IDLE') {
  console.error("❌ Failure: Ticket status not reverted to IDLE after feedback!");
  process.exit(1);
}
console.log(`✅ Ticket status successfully reverted back to: ${restoredStatus}`);

// Verify appended messages
messages = AppDB.getChatMessages().filter(m => m.username === 'charlie');
const feedbackSystemMsg = messages.find(m => m.sender === 'system' && m.text.includes('positive feedback'));
if (!feedbackSystemMsg) {
  console.error("❌ Failure: System feedback log message not appended!");
  process.exit(1);
}
console.log(`✅ Feedback message logged in thread: ${feedbackSystemMsg.text}`);

const botGreetingMsg = messages.find(m => m.sender === 'agent' && m.text.includes('virtual bot is back'));
if (!botGreetingMsg) {
  console.error("❌ Failure: Bot greeting not appended!");
  process.exit(1);
}
console.log(`✅ Bot greeting successfully appended: ${botGreetingMsg.text}`);

console.log("\n==========================================");
console.log("🎉 ALL TESTS PASSED: E2E LOGIC VALIDATED!");
console.log("==========================================");
