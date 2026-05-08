const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '../../data/bot.db');
let db;

function initDatabase() {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schema);

  seedBusinessInfo();
}

function seedBusinessInfo() {
  const existing = db.prepare('SELECT COUNT(*) as count FROM business_info').get();
  if (existing.count > 0) return;

  const defaultInfo = {
    about: "HibAI is an AI education community designed to help beginners and intermediate learners master AI content creation and start earning money online with AI skills within 90 days.",
    services_month1: "AI Foundations: Understanding AI tools, prompt engineering, custom GPTs, AI image/video/voice generation, learning important AI tools without wasting money.",
    services_month2: "Practical Content Creation: AI UGC content, AI ads, virtual influencers, digital characters, professional workflows, portfolio building.",
    services_month3: "Monetization & Clients: Launching AI services, personal branding, social media growth, finding clients, pricing services, collaborations.",
    community_benefits: "Private WhatsApp community, weekly live sessions & Q&A, daily support, personal feedback from HibAI, networking, access to premium AI tools, collaboration opportunities.",
    course_format: "20+ hours of pre-recorded lessons, new lessons added regularly, weekly live sessions (usually Sundays), lives recorded for replay.",
    pricing_monthly: "$29/month (recommended 3 months). Price will increase soon to $39/month.",
    pricing_yearly: "$180/year (around 50% cheaper than monthly). Best for long-term access.",
    availability: "Online community - students access lessons anytime. Support via WhatsApp group, weekly lives, direct feedback, and private communication.",
    payment_methods: "Moroccan bank cards (MAD), International cards / dotation (USD).",
    enrollment_link: "https://societiz.com/communities/learn-earn-with-ai-262551",
    instagram: "https://www.instagram.com/hibssssi",
    whatsapp_support: "+212 641-464830",
    target_audience: "Beginners learning AI, freelancers, content creators, entrepreneurs, students wanting to earn online with AI.",
    language: "Program taught mainly in Moroccan Darija with English AI/tech keywords explained simply.",
    certificate: "No official certificate. Focus is on real skills, portfolio, real projects, and getting paying clients."
  };

  const insert = db.prepare('INSERT INTO business_info (key, value) VALUES (?, ?)');
  const insertMany = db.transaction((info) => {
    for (const [key, value] of Object.entries(info)) {
      insert.run(key, value);
    }
  });
  insertMany(defaultInfo);
}

function getOrCreateConversation(phoneNumber) {
  let conv = db.prepare('SELECT * FROM conversations WHERE phone_number = ?').get(phoneNumber);
  if (!conv) {
    const result = db.prepare('INSERT INTO conversations (phone_number) VALUES (?)').run(phoneNumber);
    conv = db.prepare('SELECT * FROM conversations WHERE id = ?').get(result.lastInsertRowid);
  } else {
    db.prepare('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(conv.id);
  }
  return conv;
}

function addMessage(conversationId, role, content) {
  db.prepare('INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)').run(conversationId, role, content);
}

function getMessageHistory(conversationId, limit = 10) {
  return db.prepare(
    'SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY timestamp DESC LIMIT ?'
  ).all(conversationId, limit).reverse();
}

function getAllConversations() {
  return db.prepare(`
    SELECT c.*, 
      (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY timestamp DESC LIMIT 1) as last_message,
      (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id) as message_count
    FROM conversations c 
    ORDER BY c.updated_at DESC
  `).all();
}

function getConversationMessages(conversationId) {
  return db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY timestamp ASC').all(conversationId);
}

function getBusinessInfo() {
  const rows = db.prepare('SELECT key, value FROM business_info').all();
  const info = {};
  for (const row of rows) {
    info[row.key] = row.value;
  }
  return info;
}

function updateBusinessInfo(key, value) {
  db.prepare('INSERT OR REPLACE INTO business_info (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)').run(key, value);
}

module.exports = {
  initDatabase,
  getOrCreateConversation,
  addMessage,
  getMessageHistory,
  getAllConversations,
  getConversationMessages,
  getBusinessInfo,
  updateBusinessInfo
};
