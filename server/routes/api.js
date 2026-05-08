const express = require('express');
const router = express.Router();
const { getAllConversations, getConversationMessages, getBusinessInfo, updateBusinessInfo } = require('../db/database');

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token !== process.env.DASHBOARD_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

router.post('/login', (req, res) => {
  const { password } = req.body;
  if (password === process.env.DASHBOARD_PASSWORD) {
    return res.json({ token: password });
  }
  res.status(401).json({ error: 'Invalid password' });
});

router.get('/conversations', authMiddleware, (req, res) => {
  const conversations = getAllConversations();
  res.json(conversations);
});

router.get('/conversations/:id/messages', authMiddleware, (req, res) => {
  const messages = getConversationMessages(parseInt(req.params.id));
  res.json(messages);
});

router.get('/business-info', authMiddleware, (req, res) => {
  const info = getBusinessInfo();
  res.json(info);
});

router.put('/business-info', authMiddleware, (req, res) => {
  const updates = req.body;
  for (const [key, value] of Object.entries(updates)) {
    updateBusinessInfo(key, value);
  }
  res.json({ success: true, data: getBusinessInfo() });
});

module.exports = router;
