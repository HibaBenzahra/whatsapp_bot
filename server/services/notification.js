const { sendMessage } = require('./greenapi');

async function notifyOwner(senderPhone, userMessage) {
  const ownerPhone = process.env.OWNER_PHONE;
  if (!ownerPhone) return;

  const notification = `⚠️ Bot ma9derch yjaweb:\n\nMen: ${senderPhone}\nMessage: "${userMessage}"\n\nKhassek trjae lih manually.`;

  await sendMessage(ownerPhone, notification);
}

module.exports = { notifyOwner };
