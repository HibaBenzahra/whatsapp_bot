const OpenAI = require('openai');
const { buildSystemPrompt } = require('../config/systemPrompt');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function generateReply(messageHistory) {
  const systemPrompt = buildSystemPrompt();

  const messages = [
    { role: 'system', content: systemPrompt },
    ...messageHistory.map(msg => ({
      role: msg.role,
      content: msg.content
    }))
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages,
    temperature: 0.8,
    max_tokens: 500
  });

  return response.choices[0].message.content;
}

module.exports = { generateReply };
