const BASE_URL = 'https://api.green-api.com';

function getApiUrl(method) {
  const instanceId = process.env.GREENAPI_INSTANCE_ID;
  const token = process.env.GREENAPI_TOKEN;
  return `${BASE_URL}/waInstance${instanceId}/${method}/${token}`;
}

async function sendMessage(phone, text) {
  const chatId = phone.includes('@') ? phone : `${phone}@c.us`;
  const url = getApiUrl('sendMessage');

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chatId, message: text })
  });

  if (!response.ok) {
    console.error('GreenAPI sendMessage failed:', await response.text());
  }
  return response.json();
}

function parseIncomingMessage(body) {
  if (body.typeWebhook !== 'incomingMessageReceived') return null;

  const messageData = body.messageData;
  const senderPhone = body.senderData?.sender?.replace('@c.us', '') || '';
  const senderName = body.senderData?.senderName || '';

  let text = null;
  let messageType = messageData?.typeMessage || '';

  if (messageType === 'textMessage') {
    text = messageData.textMessageData?.textMessage || '';
  } else if (messageType === 'extendedTextMessage') {
    text = messageData.extendedTextMessageData?.text || '';
  }

  return { senderPhone, senderName, text, messageType };
}

module.exports = { sendMessage, parseIncomingMessage };
