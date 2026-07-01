const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

let client = null;
let ready  = false;

function initWhatsApp() {
  client = new Client({
    authStrategy: new LocalAuth({ dataPath: '.wwebjs_auth' }),
    puppeteer: {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
  });

  client.on('qr', qr => {
    console.log('\n📱 Scan this QR code with WhatsApp on your phone:\n');
    qrcode.generate(qr, { small: true });
    console.log('\nWaiting for scan…\n');
  });

  client.on('ready', () => {
    ready = true;
    console.log('✅ WhatsApp client ready — server is live.\n');
  });

  client.on('auth_failure', msg => {
    console.error('❌ WhatsApp auth failed:', msg);
  });

  client.on('disconnected', reason => {
    ready = false;
    console.warn('⚠️  WhatsApp disconnected:', reason);
  });

  client.initialize();
}

function isReady() {
  return ready;
}

async function getGroups() {
  if (!ready) throw new Error('WhatsApp client is not ready yet');
  const chats = await client.getChats();
  return chats
    .filter(c => c.isGroup)
    .map(c => ({ id: c.id._serialized, name: c.name }));
}

async function sendImageToGroup(base64Image, caption, groupName) {
  if (!ready) throw new Error('WhatsApp client is not ready yet — scan the QR in the terminal first');

  // Strip the data-URL prefix if present (e.g. "data:image/png;base64,...")
  const base64 = base64Image.replace(/^data:image\/\w+;base64,/, '');

  const chats  = await client.getChats();
  const group  = chats.find(c => c.isGroup && c.name === groupName);

  if (!group) {
    const names = chats.filter(c => c.isGroup).map(c => `"${c.name}"`).join(', ');
    throw new Error(`Group "${groupName}" not found. Your groups: ${names || 'none'}`);
  }

  const media = new MessageMedia('image/png', base64, 'food-log.png');
  await group.sendMessage(media, { caption });
}

module.exports = { initWhatsApp, isReady, getGroups, sendImageToGroup };
