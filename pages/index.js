import { useState, useRef, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import { useAuth, useCredits } from './_app';
import { deductCredits } from '../lib/credits';
import { saveToHistory } from '../lib/history';
import PersonalitySelector, { PERSONALITIES } from '../components/PersonalitySelector';

// Minimum interval between API requests (ms) to avoid rate-limiting
const MIN_REQUEST_INTERVAL = 2000;

const MODES = [
  { key: 'auto', label: '🤖 Auto' },
  { key: 'work', label: '💼 Work' },
  { key: 'dating', label: '❤️ Dating' },
  { key: 'friends', label: '👋 Friends' },
  { key: 'business', label: '📊 Business' },
  { key: 'negotiation', label: '🤝 Negotiation' },
  { key: 'roast', label: '🔥 Roast' },
];

const QUICK_ACTIONS = [
  { key: 'smart_reply', icon: '✨', title: 'Smart Reply', desc: 'AI-powered responses' },
  { key: 'rewrite', icon: '✍️', title: 'AI Rewrite', desc: 'Rewrite in any tone' },
  { key: 'translate', icon: '🌐', title: 'Translate', desc: 'Instant translation' },
  { key: 'tone_transform', icon: '🎚️', title: 'Tone Transform', desc: 'Change how you sound' },
  { key: 'intent_detect', icon: '👁️', title: 'Intent Detect', desc: 'Read between lines' },
  { key: 'roast_me', icon: '🔥', title: 'Roast Me', desc: 'Brutally honest review' },
  { key: 'summarize', icon: '📝', title: 'Summarize', desc: 'Condense to key points' },
  { key: 'message_improver', icon: '✅', title: 'Fix Grammar', desc: 'Grammarly-style fix' },
];

const VIRAL_FEATURES = [
  { key: 'chat_analyzer', icon: '📊', label: 'Chat Analyzer', cost: 3 },
  { key: 'expose_chat', icon: '💣', label: 'Expose My Chat' },
  { key: 'how_attractive', icon: '💖', label: 'How Attractive' },
  { key: 'personality_reply', icon: '🎭', label: 'Personality Reply' },
  { key: 'emotion_flip', icon: '🔄', label: 'Emotion Flip' },
  { key: 'ab_tester', icon: '⚖️', label: 'A/B Tester' },
  { key: 'funny_reply', icon: '😂', label: 'Funny Reply' },
  { key: 'outcome_predictor', icon: '🔮', label: 'Outcome Predictor' },
  { key: 'emojify', icon: '✨', label: 'Emojify Text' },
  { key: 'mini_chat', icon: '💬', label: 'AI Chat', cost: 2 },
];

const FEATURE_COSTS = {
  smart_reply: 1, what_next: 1, tone_transform: 1, communication_score: 1,
  intent_detect: 1, chat_analyzer: 3, outcome_predictor: 1, quick_reply: 1,
  message_improver: 1, roast_me: 1, how_attractive: 1, personality_reply: 1,
  funny_reply: 1, expose_chat: 1, ab_tester: 1, emotion_flip: 1,
  rewrite: 1, translate: 1, summarize: 1, mini_chat: 2, emojify: 1,
};

const FEATURE_LABELS = {
  smart_reply: '✨ Smart Reply',
  tone_transform: '🎚️ Tone Transform',
  intent_detect: '👁️ Intent Detector',
  roast_me: '🔥 Roast My Text',
  chat_analyzer: '📊 Chat Analyzer',
  expose_chat: '💣 Expose My Chat',
  how_attractive: '💖 How Attractive',
  personality_reply: '🎭 Personality Reply',
  emotion_flip: '🔄 Emotion Flip',
  ab_tester: '⚖️ A/B Tester',
  funny_reply: '😂 Funny Reply',
  outcome_predictor: '🔮 Outcome Predictor',
  communication_score: '📈 Communication Score',
  what_next: '🧭 What Next',
  message_improver: '📝 Message Improver',
};

export default function Home() {
  const [mode, setMode] = useState('auto');
  const [input, setInput] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [results, setResults] = useState([]);
  const [scores, setScores] = useState(null);
  const [activeFeature, setActiveFeature] = useState('');
  const [generating, setGenerating] = useState(false);
  const [showCreditEmpty, setShowCreditEmpty] = useState(false);
  const [error, setError] = useState('');
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [pendingRetry, setPendingRetry] = useState(null);
  const [showPersonality, setShowPersonality] = useState(false);
  const [personality, setPersonality] = useState('default');
  const lastRequestTime = useRef(0);
  const countdownRef = useRef(null);

  // Load personality
  useEffect(() => {
    const saved = localStorage.getItem('huggle_personality');
    if (saved) setPersonality(saved);
  }, []);

  // Auto-retry countdown
  useEffect(() => {
    if (retryCountdown > 0) {
      countdownRef.current = setTimeout(() => {
        setRetryCountdown((c) => c - 1);
      }, 1000);
      return () => clearTimeout(countdownRef.current);
    } else if (retryCountdown === 0 && pendingRetry) {
      // Auto-retry when countdown reaches 0
      const { feature, options } = pendingRetry;
      setPendingRetry(null);
      handleGenerate(feature, options);
    }
  }, [retryCountdown, pendingRetry]);
  const { user } = useAuth();
  const { credits } = useCredits();

  // ── Call Gemini API ──
  const handleGenerate = async (feature, options = {}) => {
    if (!input.trim()) return;
    setError('');
    setRetryCountdown(0);
    setPendingRetry(null);

    // Throttle: enforce minimum interval between requests
    const now = Date.now();
    const elapsed = now - lastRequestTime.current;
    if (elapsed < MIN_REQUEST_INTERVAL) {
      await new Promise((r) => setTimeout(r, MIN_REQUEST_INTERVAL - elapsed));
    }
    lastRequestTime.current = Date.now();

    const cost = FEATURE_COSTS[feature] || 1;

    // Check credits
    if (credits && credits.current_balance < cost) {
      setShowCreditEmpty(true);
      return;
    }

    setGenerating(true);
    setActiveFeature(feature);

    // Deduct credits first
    if (user) {
      const { success } = await deductCredits(user.id, cost);
      if (!success) {
        setShowCreditEmpty(true);
        setGenerating(false);
        return;
      }
    }

    try {
      // Call the API route
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feature,
          input,
          mode,
          options: { ...options, personalityMode: personality },
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Generation failed');
      }

      // Extract results
      const aiResult = data.result;
      setResults(aiResult.replies || []);
      setScores(aiResult.score || null);
      setShowResult(true);

      // Save to history
      if (user) {
        await saveToHistory({
          userId: user.id,
          featureName: feature,
          inputText: input,
          outputJson: aiResult,
          mode,
          creditsUsed: cost,
        });
      }
    } catch (err) {
      console.error('Generation error:', err);
      const msg = err.message || 'Something went wrong. Please try again.';
      setError(msg);

      // If rate-limited, start a 15-second countdown and auto-retry
      if (msg.toLowerCase().includes('rate') || msg.toLowerCase().includes('limit') || msg.toLowerCase().includes('wait')) {
        setRetryCountdown(15);
        setPendingRetry({ feature, options });
      }
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
  };

  const regenerateSingle = (index) => {
    handleGenerate(activeFeature);
  };

  const currentPersonality = PERSONALITIES.find((p) => p.key === personality);

  return (
    <Layout activeTab="home">
      {/* Personality + Mode Header */}
      <div className="home-persona-bar">
        <button className="home-persona-btn" onClick={() => setShowPersonality(true)}>
          <span>{currentPersonality?.icon || '🌟'}</span>
          <span>{currentPersonality?.name || 'Default'} Mode</span>
          <span style={{ opacity: 0.5, fontSize: '0.7rem' }}>▼</span>
        </button>
      </div>

      {/* Mode Selector */}
      <div className="mode-selector">
        {MODES.map((m) => (
          <button
            key={m.key}
            className={`mode-pill ${mode === m.key ? 'mode-pill--active' : ''}`}
            onClick={() => setMode(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Magic Input Box */}
      <div className="magic-input">
        <textarea
          className="magic-input__textarea"
          placeholder="Paste a message, chat, or write your own..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={5}
        />
        <div className="magic-input__actions">
          <button
            className="btn btn--primary"
            onClick={() => handleGenerate('smart_reply')}
            disabled={!input.trim() || generating}
          >
            {generating ? '⏳ Generating...' : '✨ Generate'}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          marginTop: '12px',
          padding: '14px 18px',
          background: retryCountdown > 0 ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          border: `1px solid ${retryCountdown > 0 ? 'rgba(245, 158, 11, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          borderRadius: 'var(--radius-md)',
          color: retryCountdown > 0 ? '#f59e0b' : 'var(--danger)',
          fontSize: '0.82rem',
        }}>
          {retryCountdown > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span>⏳ Rate limited — auto-retrying in <strong>{retryCountdown}s</strong></span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => {
                    setRetryCountdown(0);
                    setPendingRetry(null);
                    if (pendingRetry) handleGenerate(pendingRetry.feature, pendingRetry.options);
                  }}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(245, 158, 11, 0.4)',
                    background: 'rgba(245, 158, 11, 0.15)',
                    color: '#f59e0b',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  ⚡ Retry Now
                </button>
                <button
                  onClick={() => { setRetryCountdown(0); setPendingRetry(null); setError(''); }}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    background: 'transparent',
                    color: 'var(--text-secondary)',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  ✕ Cancel
                </button>
              </div>
            </div>
          ) : (
            <span>⚠️ {error}</span>
          )}
        </div>
      )}

      {/* Quick Actions Grid */}
      <div className="quick-actions">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action.key}
            className="quick-action"
            onClick={() => handleGenerate(action.key)}
            disabled={generating}
          >
            <span className="quick-action__icon">{action.icon}</span>
            <span className="quick-action__title">{action.title}</span>
            <span className="quick-action__desc">{action.desc}</span>
          </button>
        ))}
      </div>

      {/* Viral Features */}
      <div className="viral-section">
        <div className="section-label">✦ Try These</div>
        <div className="viral-scroll">
          {VIRAL_FEATURES.map((f) => (
            <button
              key={f.key}
              className="viral-chip"
              onClick={() => handleGenerate(f.key)}
              disabled={generating}
            >
              <span className="viral-chip__icon">{f.icon}</span>
              {f.label}
              {f.cost > 1 && <span style={{ fontSize: '0.68rem', color: 'var(--accent-blue)' }}>{f.cost}⚡</span>}
            </button>
          ))}
        </div>
      </div>

      {/* ── Result Bottom Sheet ── */}
      <div
        className={`result-overlay ${showResult ? 'result-overlay--visible' : ''}`}
        onClick={() => setShowResult(false)}
      />
      <div className={`result-sheet ${showResult ? 'result-sheet--visible' : ''}`}>
        <div className="result-sheet__handle" />
        <div className="result-sheet__header">
          <span className="result-sheet__title">
            {FEATURE_LABELS[activeFeature] || '✨ Results'}
          </span>
          <span className="result-sheet__mode">{mode}</span>
        </div>
        <div className="result-sheet__body">
          {/* Result Cards */}
          {results.map((result, i) => (
            <div className="result-card" key={i} style={{ animationDelay: `${i * 0.1}s` }}>
              <span className="result-card__label">{result.label}</span>
              <p className="result-card__text">{result.text}</p>
              <div className="result-card__actions">
                <button className="result-card__action-btn" onClick={() => copyToClipboard(result.text)}>
                  📋 Copy
                </button>
                <button className="result-card__action-btn" onClick={() => regenerateSingle(i)}>
                  🔄 Redo
                </button>
                <button className="result-card__action-btn">
                  🔖 Save
                </button>
                <button className="result-card__action-btn">
                  📤 Share
                </button>
              </div>
            </div>
          ))}

          {/* Communication Score (shown with smart_reply) */}
          {scores && (
            <div className="score-card" style={{ animation: 'card-slide-up 0.5s cubic-bezier(0.32, 0.72, 0, 1) 0.3s both' }}>
              <div className="score-card__title">📊 Communication Score</div>
              <div className="score-rings">
                {[
                  { key: 'clarity', label: 'Clarity', color: '#3b82f6' },
                  { key: 'confidence', label: 'Confidence', color: '#a855f7' },
                  { key: 'friendliness', label: 'Friendliness', color: '#22c55e' },
                  { key: 'attractiveness', label: 'Attractive', color: '#f59e0b' },
                ].map((metric) => {
                  const score = scores[metric.key] || 0;
                  return (
                    <div className="score-ring" key={metric.key}>
                      <div className="score-ring__circle" style={{
                        background: `conic-gradient(${metric.color} ${score * 3.6}deg, rgba(255,255,255,0.05) 0deg)`
                      }}>
                        <span style={{
                          background: 'var(--bg-secondary)',
                          width: '42px', height: '42px',
                          borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.85rem', fontWeight: 700
                        }}>{score}</span>
                      </div>
                      <span className="score-ring__label">{metric.label}</span>
                    </div>
                  );
                })}
              </div>
              {scores.insight && (
                <p style={{
                  marginTop: '16px',
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                  padding: '12px',
                  background: 'var(--bg-glass)',
                  borderRadius: 'var(--radius-md)',
                }}>
                  💡 {scores.insight}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Credit Empty Overlay ── */}
      {showCreditEmpty && (
        <div className="credit-overlay fade-in">
          <div className="credit-overlay__counter">0</div>
          <div className="credit-overlay__message">You're on a roll. Keep going.</div>
          <div className="credit-overlay__sub">Watch a quick ad to get 10 more credits</div>
          <button className="btn btn--watch-ad" onClick={() => setShowCreditEmpty(false)}>
            📺 Watch 30s Ad — Get 10 Credits
          </button>
          <div className="pro-card" style={{ width: '100%', maxWidth: '320px' }}>
            <div className="pro-card__title">⭐ Go Pro</div>
            <div className="pro-card__price">
              <strong>$9.99</strong>/month or <strong>$69.99</strong>/year
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Unlimited credits • No ads • Deep Analysis mode
            </p>
            <button className="btn btn--secondary btn--full">Upgrade to Pro</button>
          </div>
          <button
            className="btn btn--ghost"
            onClick={() => setShowCreditEmpty(false)}
            style={{ marginTop: '16px' }}
          >
            Maybe later
          </button>
        </div>
      )}

      {/* ── Generating Indicator ── */}
      {generating && (
        <div style={{
          position: 'fixed',
          bottom: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(12px)',
          padding: '12px 24px',
          borderRadius: 'var(--radius-full)',
          border: '1px solid var(--border-glass)',
          zIndex: 150,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '0.85rem',
          fontWeight: 600,
          animation: 'fade-in 0.3s ease',
        }}>
          <span style={{ animation: 'float 1.5s ease-in-out infinite' }}>✨</span>
          Generating with Gemini AI...
        </div>
      )}

      {/* ── Personality Selector ── */}
      <PersonalitySelector
        isOpen={showPersonality}
        onClose={() => setShowPersonality(false)}
        onSelect={(key) => setPersonality(key)}
      />
    </Layout>
  );
}
