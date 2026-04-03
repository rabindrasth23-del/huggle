import { useState, useRef, useCallback, useEffect } from 'react';

// ═══════════════════════════════════════════
// HUGGLE — Revenue-Optimized Viral MVP
// Maximize: Sessions × Ads × Engagement
// ═══════════════════════════════════════════

const MODES = [
  { key: 'reply', label: 'Reply', icon: '💬' },
  { key: 'improve', label: 'Improve', icon: '✨' },
  { key: 'roast', label: 'Roast', icon: '🔥' },
];

const TONES = ['friendly', 'flirty', 'professional'];

// ── Daily Engagement Prompts ──
const DAILY_PROMPTS = [
  { icon: '🔥', title: 'Roast of the Day', text: "My WiFi password is 'incorrect' so when I forget it, it says 'Your password is incorrect'" },
  { icon: '💬', title: 'Reply Challenge', text: "Your crush texts: 'I had a dream about you last night'" },
  { icon: '✨', title: 'Improve This', text: "hey sorry i cant make it tonight something came up my bad" },
  { icon: '🔥', title: 'Roast of the Day', text: "I put my phone on airplane mode but it didn't fly" },
  { icon: '💬', title: 'Reply Challenge', text: "Your boss texts at 11pm: 'We need to talk tomorrow morning'" },
  { icon: '✨', title: 'Fix This Text', text: "u up? was thinking maybe we could hang sometime idk lol" },
  { icon: '🔥', title: 'Roast This', text: "Just finished my 5th cup of coffee and I'm ready for my afternoon nap" },
];

const AD_MAX_PER_SESSION = 4;

export default function Home() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('reply');
  const [tone, setTone] = useState('friendly');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(-1);
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [image, setImage] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [sessionAds, setSessionAds] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showShareToast, setShowShareToast] = useState('');
  const [generationCount, setGenerationCount] = useState(0);

  const fileRef = useRef(null);
  const countdownRef = useRef(null);
  const pendingRetryRef = useRef(null);
  const resultsRef = useRef(null);

  // ── Daily Prompt (changes each day) ──
  const todayPrompt = DAILY_PROMPTS[new Date().getDate() % DAILY_PROMPTS.length];

  // ── Streak Tracker ──
  useEffect(() => {
    const today = new Date().toDateString();
    const lastVisit = localStorage.getItem('huggle_last_visit');
    const currentStreak = parseInt(localStorage.getItem('huggle_streak') || '0');

    if (lastVisit === today) {
      setStreak(currentStreak);
    } else {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const newStreak = lastVisit === yesterday ? currentStreak + 1 : 1;
      localStorage.setItem('huggle_streak', String(newStreak));
      localStorage.setItem('huggle_last_visit', today);
      setStreak(newStreak);
    }
  }, []);

  // ── Image Upload & OCR ──
  const handleImageUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setImage({ file, preview, name: file.name });
    setOcrLoading(true);
    try {
      const base64 = await fileToBase64(file);
      const res = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, mimeType: file.type }),
      });
      const data = await res.json();
      if (data.text) setInput((prev) => (prev ? prev + '\n\n' + data.text : data.text));
    } catch (err) {
      console.error('OCR failed:', err);
    } finally {
      setOcrLoading(false);
    }
  }, []);

  const removeImage = useCallback(() => {
    if (image?.preview) URL.revokeObjectURL(image.preview);
    setImage(null);
    if (fileRef.current) fileRef.current.value = '';
  }, [image]);

  // ── Generate ──
  const handleGenerate = useCallback(async (overrideMode) => {
    const useMode = overrideMode || mode;
    if (!input.trim()) return;
    setError('');
    setResults([]);
    setLoading(true);
    setRetryCountdown(0);
    clearTimeout(countdownRef.current);
    pendingRetryRef.current = null;

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: useMode, input: input.trim(), tone }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Generation failed');

      setResults(data.results || []);
      setMode(useMode);
      setGenerationCount((c) => c + 1);

      // Show ad after result (smart placement)
      if (sessionAds < AD_MAX_PER_SESSION) {
        setSessionAds((c) => c + 1);
      }

      // Scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    } catch (err) {
      const msg = err.message || 'Something went wrong.';
      setError(msg);
      if (msg.toLowerCase().includes('rate') || msg.toLowerCase().includes('limit') || msg.toLowerCase().includes('wait')) {
        startRetryCountdown();
      }
    } finally {
      setLoading(false);
    }
  }, [input, mode, tone, sessionAds]);

  const startRetryCountdown = useCallback(() => {
    let seconds = 15;
    setRetryCountdown(seconds);
    pendingRetryRef.current = true;
    const tick = () => {
      seconds--;
      if (seconds <= 0) {
        setRetryCountdown(0);
        if (pendingRetryRef.current) {
          pendingRetryRef.current = null;
          handleGenerate();
        }
        return;
      }
      setRetryCountdown(seconds);
      countdownRef.current = setTimeout(tick, 1000);
    };
    countdownRef.current = setTimeout(tick, 1000);
  }, [handleGenerate]);

  // ── Copy ──
  const copyText = useCallback(async (text, idx) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(-1), 1500);
  }, []);

  // ── Share as Image ──
  const shareAsImage = useCallback(async (text, label) => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 800;
      canvas.height = 500;

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 800, 500);
      grad.addColorStop(0, '#0a0a1a');
      grad.addColorStop(0.5, '#12122a');
      grad.addColorStop(1, '#0d0d1f');
      ctx.fillStyle = grad;
      ctx.roundRect(0, 0, 800, 500, 20);
      ctx.fill();

      // Border glow
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.3)';
      ctx.lineWidth = 2;
      ctx.roundRect(0, 0, 800, 500, 20);
      ctx.stroke();

      // Label
      ctx.fillStyle = '#a78bfa';
      ctx.font = 'bold 16px Inter, sans-serif';
      ctx.fillText(label.toUpperCase(), 40, 50);

      // Divider
      ctx.fillStyle = 'rgba(167, 139, 250, 0.2)';
      ctx.fillRect(40, 65, 720, 1);

      // Text content - word wrap
      ctx.fillStyle = '#f0f0f5';
      ctx.font = '20px Inter, sans-serif';
      const words = text.split(' ');
      let line = '';
      let y = 110;
      const maxWidth = 720;
      for (const word of words) {
        const test = line + word + ' ';
        if (ctx.measureText(test).width > maxWidth && line) {
          ctx.fillText(line.trim(), 40, y);
          line = word + ' ';
          y += 32;
        } else {
          line = test;
        }
      }
      ctx.fillText(line.trim(), 40, y);

      // Branding
      ctx.fillStyle = 'rgba(167, 139, 250, 0.4)';
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.fillText('huggle.ai ✨', 40, 470);

      ctx.fillStyle = 'rgba(240, 240, 245, 0.2)';
      ctx.font = '12px Inter, sans-serif';
      ctx.fillText('AI Conversation Copilot', 130, 470);

      // Convert to blob and share
      canvas.toBlob(async (blob) => {
        const file = new File([blob], 'huggle-result.png', { type: 'image/png' });

        if (navigator.share && navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            title: 'Huggle AI Result',
            text: `${label}: ${text.substring(0, 100)}...`,
            files: [file],
          });
        } else {
          // Fallback: download
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'huggle-result.png';
          a.click();
          URL.revokeObjectURL(url);
          setShowShareToast('📥 Image saved!');
          setTimeout(() => setShowShareToast(''), 2000);
        }
      }, 'image/png');
    } catch (err) {
      console.error('Share as image failed:', err);
    }
  }, []);

  // ── Share via Web Share API ──
  const shareText = useCallback(async (text, label) => {
    const shareData = {
      title: 'Huggle AI',
      text: `${label}\n\n${text}\n\n— Made with Huggle AI ✨`,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.text);
        setShowShareToast('📋 Copied to share!');
        setTimeout(() => setShowShareToast(''), 2000);
      }
    } catch (err) {
      if (err.name !== 'AbortError') console.error('Share failed:', err);
    }
  }, []);

  // ── Use Daily Prompt ──
  const useDailyPrompt = useCallback(() => {
    setInput(todayPrompt.text);
    const autoMode = todayPrompt.title.includes('Roast') ? 'roast'
      : todayPrompt.title.includes('Improve') || todayPrompt.title.includes('Fix') ? 'improve'
      : 'reply';
    setMode(autoMode);
    setResults([]);
  }, [todayPrompt]);

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header__brand">
          <span className="header__logo">Huggle</span>
          {streak > 1 && (
            <span className="header__streak" title={`${streak} day streak!`}>
              🔥 {streak}
            </span>
          )}
        </div>
        <p className="header__tagline">Paste → Pick Mode → Get AI Response</p>
      </header>

      {/* ── Main Content ── */}
      <main className="main">
        {/* Daily Engagement Card */}
        {results.length === 0 && (
          <button className="daily-card" onClick={useDailyPrompt} id="daily-prompt">
            <div className="daily-card__badge">
              <span>{todayPrompt.icon}</span>
              <span className="daily-card__title">{todayPrompt.title}</span>
              <span className="daily-card__tag">TODAY</span>
            </div>
            <p className="daily-card__text">"{todayPrompt.text}"</p>
            <span className="daily-card__cta">Tap to try →</span>
          </button>
        )}

        {/* Input Box */}
        <div className="input-container">
          <textarea
            id="huggle-input"
            className="input-container__textarea"
            placeholder="Paste a message, chat, or type anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={5}
          />
          <button
            className="input-container__upload"
            onClick={() => fileRef.current?.click()}
            title="Upload screenshot for OCR"
            aria-label="Upload screenshot"
            id="upload-btn"
          >
            📎
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="input-container__file"
            onChange={handleImageUpload}
          />
          {image && (
            <div className="input-container__preview">
              <img src={image.preview} alt="Preview" className="input-container__preview-thumb" />
              <div className="input-container__preview-info">
                <div className="input-container__preview-name">{image.name}</div>
                <div className="input-container__preview-status">
                  {ocrLoading ? '⏳ Extracting text...' : '✓ Text extracted'}
                </div>
              </div>
              <button className="input-container__preview-remove" onClick={removeImage} aria-label="Remove image">✕</button>
            </div>
          )}
        </div>

        {/* Mode Selector */}
        <div className="mode-selector">
          {MODES.map((m) => (
            <button
              key={m.key}
              id={`mode-${m.key}`}
              className={`mode-btn mode-btn--${m.key} ${mode === m.key ? 'mode-btn--active' : ''}`}
              onClick={() => { setMode(m.key); setResults([]); }}
            >
              <span className="mode-btn__icon">{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>

        {/* Tone Selector (Reply mode only) */}
        {mode === 'reply' && (
          <div className="tone-selector">
            {TONES.map((t) => (
              <button
                key={t}
                id={`tone-${t}`}
                className={`tone-btn ${tone === t ? 'tone-btn--active' : ''}`}
                onClick={() => setTone(t)}
              >
                {t === 'friendly' ? '😊' : t === 'flirty' ? '😏' : '👔'} {t}
              </button>
            ))}
          </div>
        )}

        {/* Generate Button */}
        <button
          id="generate-btn"
          className={`generate-btn ${loading ? 'generate-btn--loading' : ''}`}
          onClick={() => handleGenerate()}
          disabled={!input.trim() || loading || ocrLoading}
        >
          {loading ? (
            <><span className="generate-btn__spinner" /> Generating...</>
          ) : (
            <>⚡ Generate</>
          )}
        </button>

        {/* Error */}
        {error && (
          <div className={`error-msg ${retryCountdown > 0 ? 'error-msg--retry' : ''}`}>
            {retryCountdown > 0 ? (
              <>
                <span>⏳ Rate limited — auto-retrying in <strong>{retryCountdown}s</strong></span>
                <div className="error-msg__actions">
                  <button className="error-msg__btn error-msg__btn--retry" onClick={() => {
                    clearTimeout(countdownRef.current);
                    setRetryCountdown(0);
                    pendingRetryRef.current = null;
                    handleGenerate();
                  }}>⚡ Retry Now</button>
                  <button className="error-msg__btn error-msg__btn--cancel" onClick={() => {
                    clearTimeout(countdownRef.current);
                    setRetryCountdown(0);
                    pendingRetryRef.current = null;
                    setError('');
                  }}>✕ Cancel</button>
                </div>
              </>
            ) : (
              <span>⚠️ {error}</span>
            )}
          </div>
        )}

        {/* ═══ RESULTS + ENGAGEMENT LOOP ═══ */}
        {results.length > 0 && (
          <div className="results" ref={resultsRef}>
            {results.map((r, i) => (
              <div
                key={i}
                className={`result-card ${r.type === 'roast' ? 'result-card--roast' : ''} ${r.type === 'improved' ? 'result-card--improved' : ''}`}
              >
                <div className="result-card__header">
                  <span className="result-card__label">{r.label}</span>
                </div>
                <p className="result-card__text">{r.text}</p>
                {/* Action Buttons Row */}
                <div className="result-card__actions">
                  <button
                    className={`result-card__action-btn ${copiedIdx === i ? 'result-card__action-btn--success' : ''}`}
                    onClick={() => copyText(r.text, i)}
                    id={`copy-btn-${i}`}
                  >
                    {copiedIdx === i ? '✓ Copied' : '📋 Copy'}
                  </button>
                  <button
                    className="result-card__action-btn"
                    onClick={() => shareAsImage(r.text, r.label)}
                    id={`share-img-${i}`}
                  >
                    🖼️ Share
                  </button>
                  <button
                    className="result-card__action-btn"
                    onClick={() => shareText(r.text, r.label)}
                    id={`share-text-${i}`}
                  >
                    📤 Send
                  </button>
                </div>
              </div>
            ))}

            {/* ── Ad Slot (After Results) ── */}
            {sessionAds <= AD_MAX_PER_SESSION && (
              <div className="ad-slot" id="ad-after-result">
                <div className="ad-slot__inner">
                  <span className="ad-slot__label">Sponsored</span>
                  <div className="ad-slot__placeholder">
                    <span className="ad-slot__icon">📢</span>
                    <span className="ad-slot__text">Ad Space — Native Format</span>
                  </div>
                </div>
              </div>
            )}

            {/* ── Multi-Touch Flow: Quick Actions ── */}
            <div className="flow-actions">
              <span className="flow-actions__label">Keep going</span>
              <div className="flow-actions__grid">
                <button
                  className="flow-btn"
                  onClick={() => handleGenerate()}
                  disabled={loading}
                  id="try-again-btn"
                >
                  <span>🔄</span> Try Again
                </button>
                {mode !== 'roast' && (
                  <button
                    className="flow-btn flow-btn--roast"
                    onClick={() => handleGenerate('roast')}
                    disabled={loading}
                    id="flow-roast-btn"
                  >
                    <span>🔥</span> Roast It
                  </button>
                )}
                {mode !== 'improve' && (
                  <button
                    className="flow-btn flow-btn--improve"
                    onClick={() => handleGenerate('improve')}
                    disabled={loading}
                    id="flow-improve-btn"
                  >
                    <span>✨</span> Improve
                  </button>
                )}
                {mode !== 'reply' && (
                  <button
                    className="flow-btn flow-btn--reply"
                    onClick={() => handleGenerate('reply')}
                    disabled={loading}
                    id="flow-reply-btn"
                  >
                    <span>💬</span> Reply
                  </button>
                )}
              </div>
            </div>

            {/* ── Tone Variations (Reply mode) ── */}
            {mode === 'reply' && (
              <div className="tone-variations">
                <span className="tone-variations__label">Try different tones</span>
                <div className="tone-variations__grid">
                  {TONES.filter((t) => t !== tone).map((t) => (
                    <button
                      key={t}
                      className="tone-var-btn"
                      onClick={() => { setTone(t); setTimeout(() => handleGenerate(), 50); }}
                      disabled={loading}
                    >
                      {t === 'friendly' ? '😊' : t === 'flirty' ? '😏' : '👔'} {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Stats Badge (engagement) ── */}
        {generationCount > 0 && (
          <div className="stats-badge">
            <span>⚡ {generationCount} generation{generationCount > 1 ? 's' : ''} this session</span>
          </div>
        )}
      </main>

      {/* ── Share Toast ── */}
      {showShareToast && (
        <div className="share-toast">{showShareToast}</div>
      )}

      {/* ── Footer ── */}
      <footer className="footer">
        <p className="footer__text">Huggle AI — Utility + Speed + Virality</p>
      </footer>
    </div>
  );
}

// ── Helpers ──
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
