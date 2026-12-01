require('dotenv').config();
const express = require('express');
const cors = require('cors');

function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json());
  app.get('/api/health', (req, res) => res.json({ ok: true }));
  return app;
}

module.exports = createApp;
