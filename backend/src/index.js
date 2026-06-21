const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const chatRoutes = require('./routes/chat');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '../../frontend')));

app.use('/api', chatRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', name: 'JamAI' });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

app.listen(config.port, () => {
  console.log(`JamAI running at http://127.0.0.1:${config.port}`);
});
