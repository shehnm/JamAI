const express = require('express');
const config = require('../config');
const chatService = require('../services/chatService');

const router = express.Router();

router.get('/models', (_req, res) => {
  const models = chatService.getModels();
  res.json({ models, default: config.defaultModel });
});

router.post('/chat', async (req, res) => {
  const { model = config.defaultModel, messages, stream = true } = req.body;

  if (!messages?.length) {
    return res.status(400).json({ error: 'پیام‌ها الزامی است' });
  }

  try {
    const upstream = await chatService.sendMessage({ model, messages, stream });

    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(decoder.decode(value, { stream: true }));
      }
      res.end();
    } else {
      const data = await upstream.json();
      res.json(data);
    }
  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
