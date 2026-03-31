import { GoogleGenerativeAI } from '@google/generative-ai';

// ============================================
// GEMINI AI ROUTER
// Central AI engine for all features
// ============================================

if (!process.env.GEMINI_API_KEY) {
  console.error('❌ GEMINI_API_KEY is not set in .env.local');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const MODEL_NAME = 'gemini-2.0-flash';

// ── Prompt Templates ──

const PROMPTS = {
  // ─── Smart Reply Generator ───
  smart_reply: (input, mode, personality) => `You are an expert communication assistant.${personality ? ' ' + personality : ''} A user received this message and needs help replying.

Message received: "${input}"
Context mode: ${mode}

Generate exactly 3 reply options in JSON format:
1. SHORT reply (under 30 words) — quick, low-effort
2. MEDIUM reply (40-80 words) — standard conversational
3. DETAILED reply (80-150 words) — strategic, high-stakes

Return JSON:
{
  "replies": [
    { "label": "Quick & Direct", "tone": "<one-line tone description>", "text": "<reply text>" },
    { "label": "Balanced & Warm", "tone": "<one-line tone description>", "text": "<reply text>" },
    { "label": "Strategic & Detailed", "tone": "<one-line tone description>", "text": "<reply text>" }
  ],
  "score": {
    "clarity": <0-100>,
    "confidence": <0-100>,
    "friendliness": <0-100>,
    "attractiveness": <0-100>,
    "insight": "<2-3 sentence analysis of the original message>"
  }
}`,

  // ─── What Should I Say Next ───
  what_next: (input, mode, _, personality) => `You are a conversation strategist.${personality ? ' ' + personality : ''} Analyze this multi-message thread and suggest what to say next.

Conversation: "${input}"
Context mode: ${mode}

Generate 4 possible next moves in JSON:
{
  "replies": [
    { "label": "Calm Reply", "tone": "<tone description>", "text": "<reply>" },
    { "label": "Confident Reply", "tone": "<tone description>", "text": "<reply>" },
    { "label": "Playful Reply", "tone": "<tone description>", "text": "<reply>" },
    { "label": "Ignore Strategy", "tone": "Strategic silence", "text": "<explanation of what happens if they don't reply>" }
  ]
}`,

  // ─── Tone Transformer ───
  tone_transform: (input, mode, targetTone, personality) => `You are a message tone expert.${personality ? ' ' + personality : ''} Rewrite this message in the target tone.

Original message: "${input}"
Target tone: ${targetTone || 'Professional'}
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "${targetTone || 'Professional'}", "tone": "<tone description>", "text": "<rewritten message>" }
  ]
}`,

  // ─── Communication Score ───
  communication_score: (input, mode) => `You are a communication psychologist. Score this message on 4 metrics.

Message: "${input}"
Context: ${mode}

Return JSON:
{
  "score": {
    "clarity": <0-100>,
    "confidence": <0-100>,
    "friendliness": <0-100>,
    "attractiveness": <0-100>,
    "insight": "<2-3 sentence human-readable analysis>"
  },
  "improved_version": "<improved version of the message>"
}`,

  // ─── Intent Detector ───
  intent_detect: (input, mode) => `You are an expert in reading subtext and hidden intentions. Analyze this message.

Message: "${input}"
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "🧠 Emotional Intent", "tone": "Analysis", "text": "<what the sender emotionally intends>" },
    { "label": "📊 Seriousness Level", "tone": "<Casual/Moderate/Serious/Critical>", "text": "<how serious this message is>" },
    { "label": "🔍 Hidden Message", "tone": "Subtext decoded", "text": "<plain-English translation of what they really mean>" },
    { "label": "💡 Interest Level", "tone": "<percentage>% interested", "text": "<analysis of their engagement level>" }
  ]
}`,

  // ─── Chat Analyzer (Deep, 3 credits) ───
  chat_analyzer: (input, mode) => `You are a relationship and communication analyst. Perform comprehensive analysis of this conversation.

Conversation: "${input}"
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "⚖️ Who Is More Interested", "tone": "Balance analysis", "text": "<who is more invested, with evidence>" },
    { "label": "👑 Dominance & Control", "tone": "Power dynamics", "text": "<who leads, who follows>" },
    { "label": "🚩 Red Flags", "tone": "Warning signs", "text": "<specific phrases indicating issues>" },
    { "label": "📈 Relationship Direction", "tone": "<Growing/Plateauing/Declining>", "text": "<trend analysis>" },
    { "label": "💬 Communication Patterns", "tone": "Behavioral analysis", "text": "<message patterns analysis>" },
    { "label": "📝 AI Summary", "tone": "Expert advice", "text": "<3-4 paragraph narrative analysis>" }
  ]
}`,

  // ─── Outcome Predictor ───
  outcome_predictor: (input, mode) => `You are a conversation outcome predictor. Predict what happens if this message is sent.

Message: "${input}"
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "💬 Most Likely Reply", "tone": "Prediction", "text": "<predicted response>" },
    { "label": "📊 Success Probability", "tone": "<percentage>%", "text": "<analysis>" },
    { "label": "⚠️ Risk Level", "tone": "<Low/Medium/High>", "text": "<what could go wrong>" }
  ]
}`,

  // ─── Quick Reply ───
  quick_reply: (input, mode, action) => `You are a rapid response generator. Generate a single optimized reply.

Message: "${input}"
Action type: ${action}
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "${(action || 'reply').replace(/_/g, ' ')}", "tone": "<tone description>", "text": "<the reply>" }
  ]
}`,

  // ─── Message Improver ───
  message_improver: (input, mode, improvement) => `You are a message editing expert. Improve this message.

Original: "${input}"
Improvement: ${improvement || 'fix_grammar'}
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "${improvement === 'make_professional' ? 'Professional Version' : improvement === 'improve_clarity' ? 'Clearer Version' : 'Grammar Fixed'}", "tone": "<what changed>", "text": "<improved message>" }
  ],
  "changes": ["<list of specific changes made>"]
}`,

  // ─── Roast My Text ───
  roast_me: (input, mode) => `You are a sharp-witted comedian and communication expert. Roast this message HARD — be specific, funny, and devastating. Then provide an improved version.

Message: "${input}"
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "🔥 The Roast", "tone": "Brutally honest comedy", "text": "<the roast>" },
    { "label": "✅ Improved Version", "tone": "Actually good now", "text": "<the improved message>" }
  ]
}`,

  // ─── How Attractive Do I Sound ───
  how_attractive: (input, mode) => `You are a social psychology expert analyzing message attractiveness. Be brutally honest but entertaining.

Message: "${input}"
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "💖 Attractiveness Score", "tone": "<score>/100", "text": "<analysis>" },
    { "label": "💪 Confidence Level", "tone": "<level>", "text": "<analysis>" },
    { "label": "😬 Desperation Level", "tone": "<score>/100", "text": "<analysis>" }
  ]
}`,

  // ─── Reply Like a Personality ───
  personality_reply: (input, mode, personality) => `You are writing a reply AS: ${personality || 'CEO'}.

Message received: "${input}"
Personality: ${personality || 'CEO'}
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "${personality || 'CEO'} Reply", "tone": "<communication style>", "text": "<the reply>" }
  ]
}`,

  // ─── Funny Reply ───
  funny_reply: (input, mode) => `You are a comedic reply expert. Generate 3 humorous responses.

Message: "${input}"
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "🎯 Clever Comeback", "tone": "Risk: Low", "text": "<witty reply>" },
    { "label": "😅 Self-Deprecating", "tone": "Risk: Medium", "text": "<funny self-deprecating reply>" },
    { "label": "🤪 Absurdist", "tone": "Risk: High", "text": "<strange and funny reply>" }
  ]
}`,

  // ─── Expose My Chat ───
  expose_chat: (input, mode) => `You are a brutally honest conversation analyst. Expose what's REALLY happening. Be direct.

Conversation: "${input}"
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "💣 Exposure #1", "tone": "Brutal truth", "text": "<first revelation>" },
    { "label": "💣 Exposure #2", "tone": "Brutal truth", "text": "<second revelation>" },
    { "label": "💣 Exposure #3", "tone": "Brutal truth", "text": "<third revelation>" }
  ]
}`,

  // ─── A/B Reply Tester ───
  ab_tester: (input, mode) => `You are a message effectiveness analyst. Compare two reply options separated by "---VS---".

Options: "${input}"
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "🏆 Winner", "tone": "Verdict", "text": "<which option wins>" },
    { "label": "📊 Analysis", "tone": "Comparison", "text": "<why one is better>" },
    { "label": "💡 Best Version", "tone": "Optimized", "text": "<even better version>" }
  ]
}`,

  // ─── Emotion Flip ───
  emotion_flip: (input, mode, flip) => `You are an emotional intelligence expert. Transform the emotional register.

Message: "${input}"
Transform: ${flip || 'Angry to Calm'}
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "${flip || 'Angry → Calm'}", "tone": "<emotional shift>", "text": "<rewritten message>" }
  ]
}`,

  // ═══════════════════════════════════════
  // NEW FEATURES — Phase 2+
  // ═══════════════════════════════════════

  // ─── AI Rewrite ───
  rewrite: (input, mode, targetTone, personality) => `You are a writing expert.${personality ? ' ' + personality : ''} Rewrite this message in the specified style.

Original: "${input}"
Style: ${targetTone || 'Rewrite'}
Context: ${mode}

Generate 2 rewrite options.

Return JSON:
{
  "replies": [
    { "label": "${targetTone || 'Rewrite'} v1", "tone": "<description>", "text": "<rewritten message>" },
    { "label": "${targetTone || 'Rewrite'} v2", "tone": "<description>", "text": "<alternative rewrite>" }
  ]
}`,

  // ─── Translate ───
  translate: (input, mode, targetLang) => `You are an expert translator. Translate this text accurately while preserving tone and intent.

Text: "${input}"
Target language: ${targetLang || 'Nepali'}

Return JSON:
{
  "replies": [
    { "label": "🌐 ${targetLang || 'Nepali'} Translation", "tone": "Translated", "text": "<translated text>" },
    { "label": "📝 Transliteration", "tone": "Romanized", "text": "<romanized pronunciation if applicable>" }
  ]
}`,

  // ─── Summarize ───
  summarize: (input) => `You are an expert summarizer. Condense this text to key points while preserving meaning.

Text: "${input}"

Return JSON:
{
  "replies": [
    { "label": "📝 Summary", "tone": "Condensed", "text": "<concise summary in 2-3 sentences>" },
    { "label": "🎯 Key Points", "tone": "Bullet points", "text": "<3-5 key points as bullet list>" }
  ]
}`,

  // ─── Mini Chat (ChatGPT-style) ───
  mini_chat: (input, mode, options) => `You are Huggle AI, a helpful, concise, and friendly assistant built into a keyboard app. Keep responses under 150 words unless asked for more detail.

Previous conversation:
${options?.conversationContext || '(none)'}

User says: "${options?.newMessage || input}"

Respond helpfully and conversationally. Return JSON:
{
  "replies": [
    { "label": "🤖 Huggle AI", "tone": "Assistant", "text": "<your response>" }
  ]
}`,

  // ─── Predict Words (AI fallback) ───
  predict_words: (input) => `You are a predictive text engine. Given the text so far, predict the most likely next 5 words the user might type.

Text so far: "${input}"

Return JSON:
{
  "replies": [
    { "label": "Predictions", "tone": "Next words", "text": "<word1>, <word2>, <word3>, <word4>, <word5>" }
  ]
}`,

  // ─── Emoji Suggest ───
  emoji_suggest: (input) => `You are an emoji expert. Based on this text, suggest the 8 most relevant emojis that match the mood, topic, and tone.

Text: "${input}"

Return JSON:
{
  "replies": [
    { "label": "🎯 Matching Emojis", "tone": "AI-picked", "text": "<8 emojis separated by spaces>" }
  ]
}`,

  // ─── Emojify Text ───
  emojify: (input) => `You are an emoji expert. Take this text and insert relevant emojis throughout to make it more expressive and fun. Don't change the words, just add emojis at natural points.

Text: "${input}"

Return JSON:
{
  "replies": [
    { "label": "✨ Emojified", "tone": "Enhanced", "text": "<the text with emojis sprinkled throughout>" }
  ]
}`,

  // ─── Smart Reply with Tone ───
  smart_reply_toned: (input, mode, tone, personality) => `You are a reply expert.${personality ? ' ' + personality : ''} Generate 3 replies in the "${tone || 'casual'}" tone style.

Message received: "${input}"
Desired tone: ${tone || 'casual'}
Context: ${mode}

Return JSON:
{
  "replies": [
    { "label": "💬 Option 1", "tone": "${tone || 'casual'}", "text": "<reply option 1>" },
    { "label": "💬 Option 2", "tone": "${tone || 'casual'}", "text": "<reply option 2>" },
    { "label": "💬 Option 3", "tone": "${tone || 'casual'}", "text": "<reply option 3>" }
  ]
}`,

  // ─── Meme Text Generator ───
  meme_text: (input, mode, options) => `You are a meme text expert. Generate funny, viral meme text for a "${options?.memeType || 'Drake'}" meme template with ${options?.lineCount || 2} lines.

Context/topic: "${input}"
Meme type: ${options?.memeType || 'Drake'}
Number of lines needed: ${options?.lineCount || 2}

Make it relatable, funny, and internet-culture aware. Each line should be short (under 60 chars).

Return JSON:
{
  "replies": [
    { "label": "😂 Meme Text", "tone": "Funny", "text": "${options?.lineCount > 1 ? '<line 1>\\n<line 2>' : '<meme text>'}" }
  ]
}`,
};

// ── Fallback model names ──
const FALLBACK_MODELS = ['gemini-2.0-flash', 'gemini-2.0-flash-lite'];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function tryGenerate(prompt) {
  let lastError = '';
  const MAX_RETRIES = 3;

  for (const modelName of FALLBACK_MODELS) {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const m = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            temperature: 0.85,
            topP: 0.95,
            maxOutputTokens: 2048,
            responseMimeType: 'application/json',
          },
        });
        const result = await m.generateContent(prompt);
        const text = result.response.text();
        console.log(`✅ Generated with model: ${modelName}${attempt > 0 ? ` (retry #${attempt})` : ''}`);
        return text;
      } catch (err) {
        const msg = err.message || '';
        console.error(`❌ Model ${modelName} (attempt ${attempt + 1}):`, msg.substring(0, 200));
        lastError = msg;

        if (msg.includes('429') || msg.includes('Too Many Requests') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED')) {
          if (attempt < MAX_RETRIES) {
            const delay = Math.pow(2, attempt + 1) * 1000;
            console.log(`⏳ Rate limited. Retrying in ${delay / 1000}s...`);
            await sleep(delay);
            continue;
          }
          throw new Error('RATE_LIMITED: API rate limit reached. Please wait 30-60 seconds.');
        }

        if (msg.includes('not found') || msg.includes('not supported') || msg.includes('404')) {
          break;
        }

        throw err;
      }
    }
  }
  throw new Error(lastError || 'AI generation failed. Please try again.');
}

export async function generateAIResponse({ feature, input, mode = 'auto', options = {} }) {
  const { targetTone, action, personality, improvement, flip, targetLang, conversationContext, newMessage } = options;

  let promptFn = PROMPTS[feature];
  if (!promptFn) promptFn = PROMPTS.smart_reply;

  // Get personality prompt if set
  let personalityStr = '';
  if (options.personalityMode) {
    const personalityPrompts = {
      default: 'Respond naturally with a balanced, warm, and helpful tone.',
      student: 'Respond like a college student — casual, quick, uses abbreviations and modern slang. Keep it short and relatable.',
      professional: 'Respond in a formal, polished, professional tone suitable for corporate communication. Be precise and articulate.',
      creator: 'Respond like a social media content creator — trendy, catchy, uses emojis and hashtags. Make it engaging and shareable.',
      gamer: 'Respond like a gamer — use gaming slang, abbreviations, hype language. Keep energy high and responses fast.',
      savage: 'Respond with bold, witty, unapologetic energy. Be sarcastic and clever. Alpha mindset. No sugarcoating.',
      romantic: 'Respond in a sweet, charming, slightly poetic way. Be warm, soft, and subtly flirty. Choose beautiful words.',
      ceo: 'Respond like a CEO — direct, commanding, minimal words, high authority. Every word should carry weight.',
    };
    personalityStr = personalityPrompts[options.personalityMode] || personalityPrompts.default;
  }

  let prompt;
  switch (feature) {
    case 'tone_transform':
      prompt = promptFn(input, mode, targetTone, personalityStr);
      break;
    case 'quick_reply':
      prompt = promptFn(input, mode, action);
      break;
    case 'personality_reply':
      prompt = promptFn(input, mode, personality);
      break;
    case 'message_improver':
      prompt = promptFn(input, mode, improvement);
      break;
    case 'emotion_flip':
      prompt = promptFn(input, mode, flip);
      break;
    case 'rewrite':
      prompt = promptFn(input, mode, targetTone, personalityStr);
      break;
    case 'translate':
      prompt = promptFn(input, mode, targetLang);
      break;
    case 'summarize':
      prompt = promptFn(input);
      break;
    case 'mini_chat':
      prompt = promptFn(input, mode, { conversationContext, newMessage });
      break;
    case 'predict_words':
      prompt = promptFn(input);
      break;
    case 'emoji_suggest':
      prompt = promptFn(input);
      break;
    case 'emojify':
      prompt = promptFn(input);
      break;
    case 'smart_reply_toned':
      prompt = promptFn(input, mode, targetTone, personalityStr);
      break;
    case 'meme_text':
      prompt = promptFn(input, mode, options);
      break;
    case 'smart_reply':
      prompt = promptFn(input, mode, personalityStr);
      break;
    default:
      prompt = promptFn(input, mode, undefined, personalityStr);
  }

  try {
    const text = await tryGenerate(prompt);

    let cleanText = text.trim();
    if (cleanText.startsWith('```')) {
      cleanText = cleanText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    const parsed = JSON.parse(cleanText);
    return { data: parsed, error: null };
  } catch (err) {
    console.error('Gemini API error:', err.message);

    try {
      const jsonMatch = (err.message || '').match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return { data: JSON.parse(jsonMatch[0]), error: null };
      }
    } catch {}

    return { data: null, error: err.message || 'AI generation failed' };
  }
}

// Feature credit costs
export const FEATURE_COSTS = {
  smart_reply: 1, what_next: 1, tone_transform: 1, communication_score: 1,
  intent_detect: 1, chat_analyzer: 3, outcome_predictor: 1, quick_reply: 1,
  message_improver: 1, roast_me: 1, how_attractive: 1, personality_reply: 1,
  funny_reply: 1, expose_chat: 1, ab_tester: 1, emotion_flip: 1,
  // New features
  rewrite: 1, translate: 1, summarize: 1, mini_chat: 2, predict_words: 1,
  emoji_suggest: 1, emojify: 1, smart_reply_toned: 1, meme_text: 1,
};
