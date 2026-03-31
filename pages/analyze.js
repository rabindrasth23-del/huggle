import { useState } from 'react';
import Layout from '../components/Layout';
import { useAuth, useCredits } from './_app';
import { deductCredits } from '../lib/credits';
import { saveToHistory } from '../lib/history';

const FEATURE_COSTS = {
  chat_analyzer: 3, expose_chat: 1, ab_tester: 1,
  outcome_predictor: 1, intent_detector: 1,
};

const ANALYSIS_FEATURES = [
  { key: 'chat_analyzer', icon: '📊', name: 'Chat Analyzer', desc: 'Deep-dive analysis of full conversations', cost: 3 },
  { key: 'expose_chat', icon: '💣', name: 'Expose My Chat', desc: 'Brutally honest conversation truths', cost: 1 },
];

const MORE_FEATURES = [
  { key: 'ab_tester', icon: '⚖️', name: 'A/B Reply Tester', desc: 'Compare two reply options (separate with ---VS---)', cost: 1 },
  { key: 'outcome_predictor', icon: '🔮', name: 'Outcome Predictor', desc: 'Predict what happens if you send this', cost: 1 },
  { key: 'intent_detect', icon: '👁️', name: 'Intent Detector', desc: 'Decode hidden meanings', cost: 1 },
];

export default function Analyze() {
  const [input, setInput] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [results, setResults] = useState([]);
  const [activeFeature, setActiveFeature] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const { credits } = useCredits();

  const charCount = input.length;

  const handleFeature = async (feature) => {
    if (!input.trim()) return;
    setError('');

    const cost = FEATURE_COSTS[feature.key] || 1;

    if (credits && credits.current_balance < cost) {
      setError('Not enough credits. Watch an ad or go Pro!');
      return;
    }

    setGenerating(true);
    setActiveFeature(feature);

    // Deduct credits
    if (user) {
      const { success } = await deductCredits(user.id, cost);
      if (!success) {
        setError('Not enough credits.');
        setGenerating(false);
        return;
      }
    }

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feature: feature.key,
          input,
          mode: 'auto',
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Analysis failed');
      }

      setResults(data.result.replies || []);
      setShowResult(true);

      // Save to history
      if (user) {
        await saveToHistory({
          userId: user.id,
          featureName: feature.key,
          inputText: input,
          outputJson: data.result,
          mode: 'auto',
          creditsUsed: cost,
        });
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).catch(() => {});
  };

  return (
    <Layout activeTab="analyze">
      <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 800, marginBottom: '4px' }}>
        Analyze
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
        Paste a full conversation for deep AI analysis
      </p>

      {/* Input Area */}
      <div style={{ position: 'relative' }}>
        <textarea
          className="magic-input__textarea"
          placeholder="Paste full conversation here..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={6}
          style={{
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            width: '100%',
            marginBottom: '4px'
          }}
        />
        <div style={{
          textAlign: 'right',
          fontSize: '0.72rem',
          color: 'var(--text-tertiary)',
          marginBottom: '16px'
        }}>
          {charCount} characters
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          marginBottom: '16px', padding: '12px 16px',
          background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 'var(--radius-md)', color: 'var(--danger)', fontSize: '0.82rem',
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Primary Analysis Features */}
      <div className="section-label">Deep Analysis</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
        {ANALYSIS_FEATURES.map((f) => (
          <button
            key={f.key}
            className="feature-card"
            onClick={() => handleFeature(f)}
            disabled={generating}
            style={{ opacity: generating ? 0.6 : 1 }}
          >
            <span className="feature-card__icon">{f.icon}</span>
            <div className="feature-card__info">
              <div className="feature-card__name">{f.name}</div>
              <div className="feature-card__desc">{f.desc}</div>
            </div>
            <span className="feature-card__cost">{f.cost} ⚡</span>
            <span className="feature-card__arrow">→</span>
          </button>
        ))}
      </div>

      {/* More Analysis Features */}
      <div className="section-label">More Tools</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {MORE_FEATURES.map((f) => (
          <button
            key={f.key}
            className="feature-card"
            onClick={() => handleFeature(f)}
            disabled={generating}
            style={{ opacity: generating ? 0.6 : 1 }}
          >
            <span className="feature-card__icon">{f.icon}</span>
            <div className="feature-card__info">
              <div className="feature-card__name">{f.name}</div>
              <div className="feature-card__desc">{f.desc}</div>
            </div>
            <span className="feature-card__cost">{f.cost} ⚡</span>
            <span className="feature-card__arrow">→</span>
          </button>
        ))}
      </div>

      {/* ── Results Bottom Sheet ── */}
      <div
        className={`result-overlay ${showResult ? 'result-overlay--visible' : ''}`}
        onClick={() => setShowResult(false)}
      />
      <div className={`result-sheet ${showResult ? 'result-sheet--visible' : ''}`}>
        <div className="result-sheet__handle" />
        <div className="result-sheet__header">
          <span className="result-sheet__title">
            {activeFeature?.icon} {activeFeature?.name || 'Analysis'}
          </span>
          <span className="result-sheet__mode">{activeFeature?.cost} ⚡ used</span>
        </div>
        <div className="result-sheet__body">
          {results.map((result, i) => (
            <div className="result-card" key={i} style={{ animationDelay: `${i * 0.1}s` }}>
              <span className="result-card__label">{result.label}</span>
              <p className="result-card__text">{result.text}</p>
              <div className="result-card__actions">
                <button className="result-card__action-btn" onClick={() => copyToClipboard(result.text)}>
                  📋 Copy
                </button>
                <button className="result-card__action-btn">🔖 Save</button>
                <button className="result-card__action-btn">📤 Share</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Generating */}
      {generating && (
        <div style={{
          position: 'fixed', bottom: '80px', left: '50%', transform: 'translateX(-50%)',
          background: 'var(--bg-glass)', backdropFilter: 'blur(12px)',
          padding: '12px 24px', borderRadius: 'var(--radius-full)',
          border: '1px solid var(--border-glass)', zIndex: 150,
          display: 'flex', alignItems: 'center', gap: '8px',
          fontSize: '0.85rem', fontWeight: 600, animation: 'fade-in 0.3s ease',
        }}>
          <span style={{ animation: 'float 1.5s ease-in-out infinite' }}>🔍</span>
          Analyzing with Gemini AI...
        </div>
      )}
    </Layout>
  );
}
