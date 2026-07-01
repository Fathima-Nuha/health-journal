require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const { initWhatsApp, isReady, getGroups, sendImageToGroup } = require('./whatsapp');

const app  = express();
const PORT = process.env.PORT || 3001;

// Allow requests from the Vite dev server and preview server
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:4173'],
}));

// Accept JSON bodies up to 10 MB (for base64 images)
app.use(express.json({ limit: '10mb' }));

// ── Routes ───────────────────────────────────────────────────────────────────

// Health-check / WhatsApp readiness
app.get('/api/status', (_req, res) => {
  res.json({ ready: isReady() });
});

// List all WhatsApp groups the linked account is in
app.get('/api/groups', async (_req, res) => {
  try {
    const groups = await getGroups();
    res.json(groups);
  } catch (err) {
    res.status(503).json({ error: err.message });
  }
});

// Send a food-log image to a WhatsApp group
// Body: { image: "<base64 or data-url>", caption: "...", groupName: "..." }
app.post('/api/send-whatsapp', async (req, res) => {
  const { image, caption, groupName } = req.body;

  if (!image) {
    return res.status(400).json({ error: 'No image provided' });
  }

  const target = groupName || process.env.GROUP_NAME;
  if (!target) {
    return res.status(400).json({ error: 'Group name is required' });
  }

  try {
    await sendImageToGroup(image, caption || '', target);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🚀 Health Journal server running on http://localhost:${PORT}`);
  console.log('   GET  /api/status   — WhatsApp readiness');
  console.log('   GET  /api/groups   — list your WhatsApp groups');
  console.log('   POST /api/send-whatsapp — send food log image\n');
});

// Start WhatsApp client (prints QR code on first run)
initWhatsApp();
