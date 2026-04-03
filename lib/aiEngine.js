// ============================================
// MULTI-AI ENGINE — Auto-rotation across providers
// Users never see which model is used. All transparent.
// ============================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import Bytez from 'bytez.js';

// Lightweight console-only logging for MVP
function logRequest({ engineName, model, status, latencyMs }) {
  // No-op in production, console.log handled in generateWithRotation
}

// ── Engine Registry ──
// Add your API keys in .env.local, engines auto-activate when key exists.

function getActiveEngines() {
  const engines = [];

  // Engine 1: Gemini (Google)
  if (process.env.GEMINI_API_KEY) {
    engines.push({
      name: 'gemini-flash',
      provider: 'google',
      apiKey: process.env.GEMINI_API_KEY,
      model: 'gemini-2.0-flash',
      fallbackModel: 'gemini-2.0-flash-lite',
      priority: 1,
    });
  }

  // Engine 2: DeepSeek (Chinese model — OpenAI-compatible API)
  if (process.env.DEEPSEEK_API_KEY) {
    engines.push({
      name: 'deepseek-chat',
      provider: 'openai-compatible',
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
      priority: 2,
    });
  }

  // Engine 3: Groq (Ultra-fast inference)
  if (process.env.GROQ_API_KEY) {
    engines.push({
      name: 'groq-llama',
      provider: 'openai-compatible',
      apiKey: process.env.GROQ_API_KEY,
      baseUrl: 'https://api.groq.com/openai/v1',
      model: 'llama-3.3-70b-versatile',
      priority: 3,
    });
  }

  // Engine 4: OpenRouter (access to 100+ models)
  if (process.env.OPENROUTER_API_KEY) {
    engines.push({
      name: 'openrouter',
      provider: 'openai-compatible',
      apiKey: process.env.OPENROUTER_API_KEY,
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'openrouter/free',
      priority: 4,
    });
  }

  // Engine 4b: OpenRouter (second key for extra capacity)
  if (process.env.OPENROUTER_API_KEY_2) {
    engines.push({
      name: 'openrouter-2',
      provider: 'openai-compatible',
      apiKey: process.env.OPENROUTER_API_KEY_2,
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'openrouter/free',
      priority: 4.5,
    });
  }

  // Engine 4c: OpenRouter (third key for extra capacity)
  if (process.env.OPENROUTER_API_KEY_3) {
    engines.push({
      name: 'openrouter-3',
      provider: 'openai-compatible',
      apiKey: process.env.OPENROUTER_API_KEY_3,
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'openrouter/free',
      priority: 4.7,
    });
  }

  // Engine 5: Qwen (Alibaba — Chinese model)
  if (process.env.DASHSCOPE_API_KEY) {
    engines.push({
      name: 'qwen-turbo',
      provider: 'openai-compatible',
      apiKey: process.env.DASHSCOPE_API_KEY,
      baseUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
      model: 'qwen-turbo-latest',
      priority: 5,
    });
  }

  // Engine 8: ChatGPT (OpenAI GPT-4.1 via Bytez SDK)
  if (process.env.BYTEZ_API_KEY) {
    engines.push({
      name: 'chatgpt-4.1',
      provider: 'bytez',
      apiKey: process.env.BYTEZ_API_KEY,
      model: 'openai/gpt-4.1',
      priority: 0.5, // Highest priority — GPT-4.1 is top-tier
    });
  }

  // Engine 6: Together AI
  if (process.env.TOGETHER_API_KEY) {
    engines.push({
      name: 'together-ai',
      provider: 'openai-compatible',
      apiKey: process.env.TOGETHER_API_KEY,
      baseUrl: 'https://api.together.xyz/v1',
      model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
      priority: 6,
    });
  }

  // Engine 7: Zhipu AI / GLM (Chinese model — OpenAI-compatible API)
  if (process.env.GLM_API_KEY) {
    engines.push({
      name: 'glm-flash',
      provider: 'openai-compatible',
      apiKey: process.env.GLM_API_KEY,
      baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
      model: 'glm-4.7-flash',
      fallbackBaseUrl: 'https://api.z.ai/api/paas/v4',
      priority: 7,
    });
  }

  // Sort by priority
  return engines.sort((a, b) => a.priority - b.priority);
}

// ── Round-robin tracker ──
let currentIndex = 0;
let engineFailures = {}; // { engineName: { count, cooldownUntil } }

const COOLDOWN_MS = 60000; // 1 min cooldown after 3 failures
const MAX_FAILURES = 3;

function getNextEngine(engines) {
  const now = Date.now();
  const total = engines.length;

  // Try up to total engines to find an available one
  for (let i = 0; i < total; i++) {
    const idx = (currentIndex + i) % total;
    const engine = engines[idx];
    const failure = engineFailures[engine.name];

    // Skip engines that are in cooldown
    if (failure && failure.count >= MAX_FAILURES && failure.cooldownUntil > now) {
      console.log(`⏸️  ${engine.name} is in cooldown until ${new Date(failure.cooldownUntil).toISOString()}`);
      continue;
    }

    // Reset failure count if cooldown has passed
    if (failure && failure.cooldownUntil <= now) {
      engineFailures[engine.name] = { count: 0, cooldownUntil: 0 };
    }

    // Advance the round-robin index for next call
    currentIndex = (idx + 1) % total;
    return engine;
  }

  // All engines are in cooldown — reset all and try first
  console.log('⚠️ All engines in cooldown. Resetting...');
  engineFailures = {};
  currentIndex = 0;
  return engines[0];
}

function recordFailure(engine) {
  const name = engine.name;
  if (!engineFailures[name]) {
    engineFailures[name] = { count: 0, cooldownUntil: 0 };
  }
  engineFailures[name].count++;
  if (engineFailures[name].count >= MAX_FAILURES) {
    engineFailures[name].cooldownUntil = Date.now() + COOLDOWN_MS;
    console.log(`🚫 ${name} hit ${MAX_FAILURES} failures. Cooling down for 60s.`);
  }
}

function recordSuccess(engine) {
  engineFailures[engine.name] = { count: 0, cooldownUntil: 0 };
}

// ════════════════════════════════════════════
// ENGINE CALLERS
// ════════════════════════════════════════════

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Google Gemini caller ──
async function callGemini(engine, prompt) {
  const genAI = new GoogleGenerativeAI(engine.apiKey);

  // Try primary model, then fallback
  const models = [engine.model];
  if (engine.fallbackModel) models.push(engine.fallbackModel);

  for (const modelName of models) {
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
      return result.response.text();
    } catch (err) {
      const msg = err.message || '';
      if (msg.includes('not found') || msg.includes('404')) {
        continue; // Try fallback model
      }
      throw err; // Re-throw for retry logic
    }
  }
  throw new Error('All Gemini models failed');
}

// ── OpenAI-compatible caller (DeepSeek, Groq, OpenRouter, Qwen, Together, GLM) ──
async function callOpenAICompatible(engine, prompt) {
  const baseUrls = [engine.baseUrl];
  if (engine.fallbackBaseUrl) baseUrls.push(engine.fallbackBaseUrl);

  let lastError;
  for (const baseUrl of baseUrls) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${engine.apiKey}`,
      };

      // OpenRouter needs extra headers
      if (engine.name === 'openrouter') {
        headers['HTTP-Referer'] = 'https://huggle-omega.vercel.app';
        headers['X-Title'] = 'Huggle AI Keyboard';
      }

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: engine.model,
          messages: [
            {
              role: 'system',
              content: 'You are an AI assistant. Always respond with valid JSON only. No markdown, no code blocks, just raw JSON.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.85,
          max_tokens: 2048,
          response_format: { type: 'json_object' },
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        const status = response.status;
        throw new Error(`${status}: ${errorData.substring(0, 300)}`);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || '';
    } catch (err) {
      lastError = err;
      if (baseUrls.length > 1) {
        console.log(`⚠️ ${engine.name}: ${baseUrl} failed, trying fallback...`);
      }
      continue;
    }
  }
  throw lastError;
}

// ── Bytez SDK caller (ChatGPT / OpenAI models) ──
async function callBytez(engine, prompt) {
  const sdk = new Bytez(engine.apiKey);
  const model = sdk.model(engine.model);

  const { error, output } = await model.run([
    {
      role: 'system',
      content: 'You are an AI assistant. Always respond with valid JSON only. No markdown, no code blocks, just raw JSON.',
    },
    {
      role: 'user',
      content: prompt,
    },
  ]);

  if (error) {
    throw new Error(`Bytez/${engine.model}: ${typeof error === 'string' ? error : JSON.stringify(error)}`);
  }

  // Extract text from output — handle various response shapes
  if (typeof output === 'string') return output;
  if (output?.choices?.[0]?.message?.content) return output.choices[0].message.content;
  if (output?.message?.content) return output.message.content;
  if (output?.content) return output.content;
  return JSON.stringify(output);
}

// ════════════════════════════════════════════
// MAIN ENTRY POINT
// ════════════════════════════════════════════

/**
 * Generate AI text using the best available engine.
 * Automatically rotates between engines and falls back on failure.
 * @param {string} prompt - The full prompt text
 * @returns {string} - The raw AI response text
 */
export async function generateWithRotation(prompt, feature = null) {
  const engines = getActiveEngines();

  if (engines.length === 0) {
    throw new Error('No AI engines configured. Add at least one API key to .env.local');
  }

  const totalEngines = engines.length;
  let lastError = '';

  // Try each engine with retries
  for (let attempt = 0; attempt < totalEngines; attempt++) {
    const engine = getNextEngine(engines);
    const startTime = Date.now();

    try {
      console.log(`🤖 Using engine: ${engine.name} (${engine.model})`);

      let result;
      if (engine.provider === 'google') {
        result = await callGemini(engine, prompt);
      } else if (engine.provider === 'bytez') {
        result = await callBytez(engine, prompt);
      } else {
        result = await callOpenAICompatible(engine, prompt);
      }

      const latency = Date.now() - startTime;
      recordSuccess(engine);
      console.log(`✅ Success with ${engine.name} (${latency}ms)`);

      // Log success to Supabase (fire-and-forget)
      logRequest({ engineName: engine.name, model: engine.model, status: 'ok', latencyMs: latency, feature });

      return result;

    } catch (err) {
      const msg = err.message || '';
      const latency = Date.now() - startTime;
      console.error(`❌ ${engine.name} failed:`, msg.substring(0, 200));
      lastError = msg;

      // Log failure to Supabase (fire-and-forget)
      logRequest({ engineName: engine.name, model: engine.model, status: 'error', latencyMs: latency, errorMessage: msg.substring(0, 200), feature });

      const isRateLimit = msg.includes('429') || msg.includes('rate') ||
        msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('Too Many Requests');

      if (isRateLimit) {
        recordFailure(engine);
        console.log(`🔄 Rate limited on ${engine.name}. Trying next engine...`);

        // Small delay before trying next engine
        if (attempt < totalEngines - 1) {
          await sleep(500);
        }
        continue;
      }

      // For non-rate-limit errors, still try next engine
      recordFailure(engine);
      if (attempt < totalEngines - 1) {
        console.log(`🔄 Error on ${engine.name}. Trying next...`);
        await sleep(300);
        continue;
      }
    }
  }

  // All engines failed
  if (lastError.includes('429') || lastError.includes('rate') || lastError.includes('quota')) {
    throw new Error('RATE_LIMITED: All AI engines are currently rate-limited. Please wait 30-60 seconds.');
  }
  throw new Error(lastError || 'All AI engines failed. Please try again.');
}

/**
 * Get a status summary of available engines (for debugging)
 */
export function getEngineStatus() {
  const engines = getActiveEngines();
  return engines.map((e) => ({
    name: e.name,
    model: e.model,
    active: true,
    failures: engineFailures[e.name]?.count || 0,
    inCooldown: (engineFailures[e.name]?.cooldownUntil || 0) > Date.now(),
  }));
}
