const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

app.post('/api/check-membership', async (req, res) => {
  const { userId, channelUsername } = req.body;
  if (!userId || !channelUsername) {
    return res.status(400).json({ error: 'Missing userId or channelUsername' });
  }
  if (!BOT_TOKEN) {
    return res.status(500).json({ error: 'Bot token not configured' });
  }
  try {
    const url = `https://api.telegram.org/bot${BOT_TOKEN}/getChatMember`;
    const response = await axios.get(url, {
      params: { chat_id: `@${channelUsername}`, user_id: userId }
    });
    const data = response.data;
    if (!data.ok) return res.json({ isMember: false, reason: data.description });
    const status = data.result?.status;
    const isMember = ['member', 'administrator', 'creator'].includes(status);
    res.json({ isMember, status });
  } catch (err) {
    console.error('Check failed:', err.message);
    res.status(500).json({ error: 'Verification failed' });
  }
});

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
