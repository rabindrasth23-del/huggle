import { generateAIResponse } from '../../lib/gemini';

// ═══════════════════════════════════════════
// /api/generate — Simplified AI endpoint
// Supports 3 modes: reply, improve, roast
// ═══════════════════════════════════════════

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { mode, input, tone } = req.body;

  if (!mode || !input) {
    return res.status(400).json({ error: 'Missing required fields: mode, input' });
  }

  if (input.length > 10000) {
    return res.status(400).json({ error: 'Input too long. Maximum 10,000 characters.' });
  }

  const validModes = ['reply', 'improve', 'roast'];
  if (!validModes.includes(mode)) {
    return res.status(400).json({ error: `Invalid mode. Use: ${validModes.join(', ')}` });
  }

  try {
    const { data, error } = await generateAIResponse({
      mode,
      input,
      tone: tone || 'friendly',
    });

    if (error) {
      if (error.includes('429') || error.includes('quota') || error.includes('Too Many') || error.includes('RATE_LIMITED')) {
        return res.status(429).json({
          error: 'AI is temporarily busy. Please wait a moment and try again.',
          rateLimited: true,
        });
      }
      return res.status(500).json({ error });
    }

    return res.status(200).json({
      success: true,
      mode,
      results: data.replies || [],
    });
  } catch (err) {
    console.error('API generate error:', err);
    const msg = err.message || '';
    if (msg.includes('429') || msg.includes('rate') || msg.includes('quota')) {
      return res.status(429).json({
        error: 'AI rate limit. Please wait a moment.',
        rateLimited: true,
      });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export const config = {
  api: {
    bodyParser: { sizeLimit: '500kb' },
  },
};
