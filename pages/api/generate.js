import { generateAIResponse, FEATURE_COSTS } from '../../lib/gemini';

// ============================================
// /api/generate — Main AI Router Endpoint
// Handles all feature requests via Gemini 1.5 Flash
// ============================================

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { feature, input, mode, options } = req.body;

  // Validate required fields
  if (!feature || !input) {
    return res.status(400).json({ error: 'Missing required fields: feature, input' });
  }

  if (input.length > 50000) {
    return res.status(400).json({ error: 'Input too long. Maximum 50,000 characters.' });
  }

  try {
    const { data, error } = await generateAIResponse({
      feature,
      input,
      mode: mode || 'auto',
      options: options || {},
    });

    if (error) {
      // Specific handling for quota/rate limit errors
      if (error.includes('429') || error.includes('quota') || error.includes('Too Many Requests')) {
        return res.status(429).json({ 
          error: 'AI is temporarily rate-limited. Please wait 30-60 seconds and try again. Free API keys have a limit of ~15 requests per minute.',
          rateLimited: true
        });
      }
      return res.status(500).json({ error });
    }

    return res.status(200).json({
      success: true,
      feature,
      mode,
      cost: FEATURE_COSTS[feature] || 1,
      result: data,
    });
  } catch (err) {
    console.error('API generate error:', err);
    const msg = err.message || '';
    if (msg.includes('RATE_LIMITED') || msg.includes('429') || msg.includes('quota')) {
      return res.status(429).json({ 
        error: 'AI rate limit reached. Free API keys allow ~15 requests/minute. Please wait a moment and try again.',
        rateLimited: true 
      });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// Increase body size limit for chat analyzer (long conversations)
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb',
    },
  },
};
