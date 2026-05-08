const { getOrCreateConversation, addMessage, getMessageHistory } = require('../db/database');
const { generateReply } = require('./openai');
const { sendMessage } = require('./greenapi');
const { notifyOwner } = require('./notification');

async function handleIncomingMessage(phone, name, text) {
  const conversation = getOrCreateConversation(phone);

  addMessage(conversation.id, 'user', text);

  const history = getMessageHistory(conversation.id, 10);

  let reply = await generateReply(history);

  if (reply.includes('[NEEDS_HUMAN]')) {
    reply = reply.replace('[NEEDS_HUMAN]', '').trim();
    await notifyOwner(phone, text);
  }

  addMessage(conversation.id, 'assistant', reply);

  await sendMessage(phone, reply);
}

module.exports = { handleIncomingMessage };
