const crypto = require('crypto');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  const { password } = req.body || {};
  const expected = process.env.GIFT_PASSWORD || '';

  const a = crypto.createHash('sha256').update(String(password || '')).digest();
  const b = crypto.createHash('sha256').update(expected).digest();

  if (!expected || !crypto.timingSafeEqual(a, b)) {
    await new Promise(r => setTimeout(r, 1000)); // slows down guessing
    return res.status(401).json({ error: 'wrong' });
  }

  return res.status(200).json({
    videoUrl: process.env.VIDEO_EMBED_URL || 'placeholder',
  });
};