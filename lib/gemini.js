import { generateWithRotation } from './aiEngine';

// ═══════════════════════════════════════════
// HUGGLE AI — Minimal Prompt System
// Only 3 modes: Reply, Improve, Roast
// ═══════════════════════════════════════════

const PROMPTS = {
  // ─── Reply Mode ───
  reply: (input, tone) => `You are a sharp, emotionally intelligent conversation expert. Someone received this message and needs help replying.

Message received: "${input}"
Desired tone: ${tone}

Generate exactly 3 reply suggestions. Keep them natural, human-sounding, and contextually perfect.
- Reply 1: Short and punchy (under 25 words)
- Reply 2: Medium, conversational (30-60 words)
- Reply 3: Detailed and strategic (60-100 words)

All replies must be in the "${tone}" tone.

Return valid JSON only:
{
  "replies": [
    { "label": "Quick & ${tone}", "text": "<reply 1>" },
    { "label": "Balanced & ${tone}", "text": "<reply 2>" },
    { "label": "Detailed & ${tone}", "text": "<reply 3>" }
  ]
}`,

  // ─── Improve Mode ───
  improve: (input) => `You are a world-class message editor. Rewrite this message to make it clearer, smoother, more confident, and more natural. Don't over-explain. Keep the original intent but make it significantly better.

Original message: "${input}"

Provide the improved version. Keep it concise and human.

Return valid JSON only:
{
  "replies": [
    { "label": "✨ Improved Version", "text": "<the improved message>" }
  ]
}`,

  // ─── Roast Mode ───
  roast: (input) => `You are a sharp-witted comedian. Roast this message HARD — be specific, hilarious, and devastating, but keep it playful (no hate, no discrimination, no harmful content). Then provide a genuinely improved version of the message.

Message: "${input}"

The roast should be funny enough to screenshot and share. Be creative, reference specific things in the message, and make it viral-worthy.

Return valid JSON only:
{
  "replies": [
    { "label": "🔥 Roast", "type": "roast", "text": "<the funny roast>" },
    { "label": "✨ Better Version", "type": "improved", "text": "<genuinely improved message>" }
  ]
}`,
};

/**
 * Generate AI response for the 3 MVP modes
 */
export async function generateAIResponse({ mode, input, tone = 'friendly' }) {
  const promptFn = PROMPTS[mode];
  if (!promptFn) {
    return { data: null, error: `Unknown mode: ${mode}` };
  }

  const prompt = mode === 'reply'
    ? promptFn(input, tone)
    : promptFn(input);

  try {
    const text = await generateWithRotation(prompt, mode);

    let cleanText = text.trim();
    if (cleanText.startsWith('```')) {
      cleanText = cleanText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    const parsed = JSON.parse(cleanText);
    return { data: parsed, error: null };
  } catch (err) {
    console.error('AI generation error:', err.message);

    // Try to extract JSON from error
    try {
      const jsonMatch = (err.message || '').match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return { data: JSON.parse(jsonMatch[0]), error: null };
      }
    } catch {}

    return { data: null, error: err.message || 'AI generation failed' };
  }
}
