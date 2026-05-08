const express = require('express');
const router = express.Router();
const { parseIncomingMessage, sendMessage } = require('../services/greenapi');
const { handleIncomingMessage } = require('../services/conversation');

router.post('/', async (req, res) => {
  try {
    res.status(200).json({ success: true });

    const parsed = parseIncomingMessage(req.body);
    if (!parsed) return;

    const { senderPhone, senderName, text, messageType } = parsed;

    if (!text) {
      await sendMessage(senderPhone, "Salam! Ana kanqra ghi les messages texte. 3afak kteb liya message 🙏");
      return;
    }

    if (senderPhone === process.env.OWNER_PHONE) return;

    await handleIncomingMessage(senderPhone, senderName, text);
  } catch (error) {
    console.error('Webhook error:', error);
  }
});

module.exports = router;
