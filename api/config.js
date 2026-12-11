import { hasStore } from '../lib/store.js';
export default function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=300');
  res.json({ botUsername: process.env.BOT_USERNAME || '', store: hasStore() });
}
