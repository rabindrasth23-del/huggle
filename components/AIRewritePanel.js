import { useState, useRef, useEffect } from 'react';

// ============================================
// AI REWRITE PANEL
// Floating panel for rewrite/translate/summarize
// ============================================

const REWRITE_MODES = [
  { key: 'rewrite', icon: '✍️', label: 'Rewrite' },
  { key: 'professional', icon: '💼', label: 'Professional' },
  { key: 'casual', icon: '😊', label: 'Casual' },
  { key: 'funny', icon: '😂', label: 'Funny' },
  { key: 'flirty', icon: '💕', label: 'Flirty' },
  { key: 'savage', icon: '😈', label: 'Savage' },
  { key: 'formal', icon: '🎩', label: 'Formal' },
  { key: 'gen_z', icon: '🔥', label: 'Gen Z' },
];

const TARGET_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'ne', name: 'नेपाली', flag: '🇳🇵' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
];

export default function AIRewritePanel({ isOpen, onClose, text, onUseResult, onGenerate, generating }) {
  const [activeTab, setActiveTab] = useState('rewrite');
  const [results, setResults] = useState([]);
  const [selectedLang, setSelectedLang] = useState('ne');
  const [showLangs, setShowLangs] = useState(false);

  const handleRewrite = async (style) => {
    if (!text?.trim()) return;
    const result = await onGenerate('rewrite', { targetTone: style });
    if (result) setResults(result);
  };

  const handleTranslate = async () => {
    if (!text?.trim()) return;
    const lang = TARGET_LANGUAGES.find((l) => l.code === selectedLang);
    const result = await onGenerate('translate', { targetLang: lang?.name || 'Nepali' });
    if (result) setResults(result);
  };

  const handleSummarize = async () => {
    if (!text?.trim()) return;
    const result = await onGenerate('summarize', {});
    if (result) setResults(result);
  };

  const handleGrammar = async () => {
    if (!text?.trim()) return;
    const result = await onGenerate('message_improver', { improvement: 'fix_grammar' });
    if (result) setResults(result);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="ai-panel-overlay" onClick={onClose} />
      <div className="ai-panel">
        <div className="ai-panel__handle" />
        
        {/* Tab Bar */}
        <div className="ai-panel__tabs">
          {[
            { key: 'rewrite', icon: '✍️', label: 'Rewrite' },
            { key: 'translate', icon: '🌐', label: 'Translate' },
            { key: 'summarize', icon: '📝', label: 'Summarize' },
            { key: 'grammar', icon: '✅', label: 'Grammar' },
          ].map((tab) => (
            <button
              key={tab.key}
              className={`ai-panel__tab ${activeTab === tab.key ? 'ai-panel__tab--active' : ''}`}
              onClick={() => { setActiveTab(tab.key); setResults([]); }}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Input Preview */}
        <div className="ai-panel__input-preview">
          <div className="ai-panel__input-label">Your text</div>
          <div className="ai-panel__input-text">
            {text?.substring(0, 200)}{text?.length > 200 ? '...' : ''}
          </div>
        </div>

        {/* Rewrite Tab */}
        {activeTab === 'rewrite' && (
          <div className="ai-panel__content">
            <div className="ai-panel__section-title">Choose a tone</div>
            <div className="ai-panel__tone-grid">
              {REWRITE_MODES.map((mode) => (
                <button
                  key={mode.key}
                  className="ai-panel__tone-btn"
                  onClick={() => handleRewrite(mode.label)}
                  disabled={generating}
                >
                  <span className="ai-panel__tone-icon">{mode.icon}</span>
                  <span className="ai-panel__tone-label">{mode.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Translate Tab */}
        {activeTab === 'translate' && (
          <div className="ai-panel__content">
            <div className="ai-panel__section-title">Translate to</div>
            <div className="ai-panel__lang-selector">
              <button 
                className="ai-panel__lang-current"
                onClick={() => setShowLangs(!showLangs)}
              >
                {TARGET_LANGUAGES.find((l) => l.code === selectedLang)?.flag}{' '}
                {TARGET_LANGUAGES.find((l) => l.code === selectedLang)?.name}
                <span style={{ marginLeft: 'auto', opacity: 0.5 }}>▼</span>
              </button>
              {showLangs && (
                <div className="ai-panel__lang-dropdown">
                  {TARGET_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      className={`ai-panel__lang-option ${selectedLang === lang.code ? 'ai-panel__lang-option--active' : ''}`}
                      onClick={() => { setSelectedLang(lang.code); setShowLangs(false); }}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              className="btn btn--primary btn--full"
              onClick={handleTranslate}
              disabled={generating}
              style={{ marginTop: '12px' }}
            >
              {generating ? '⏳ Translating...' : '🌐 Translate Now'}
            </button>
          </div>
        )}

        {/* Summarize Tab */}
        {activeTab === 'summarize' && (
          <div className="ai-panel__content">
            <div className="ai-panel__section-title">Condense your text</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
              AI will extract key points and create a concise summary of your text.
            </p>
            <button
              className="btn btn--primary btn--full"
              onClick={handleSummarize}
              disabled={generating}
            >
              {generating ? '⏳ Summarizing...' : '📝 Summarize Text'}
            </button>
          </div>
        )}

        {/* Grammar Tab */}
        {activeTab === 'grammar' && (
          <div className="ai-panel__content">
            <div className="ai-panel__section-title">Fix grammar & style</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
              AI will correct grammar, punctuation, and improve clarity without changing your tone.
            </p>
            <button
              className="btn btn--primary btn--full"
              onClick={handleGrammar}
              disabled={generating}
            >
              {generating ? '⏳ Checking...' : '✅ Fix Grammar'}
            </button>
          </div>
        )}

        {/* Results */}
        {generating && (
          <div className="ai-panel__loading">
            <span className="ai-panel__loading-icon">✨</span>
            <span>AI is working its magic...</span>
          </div>
        )}

        {results.length > 0 && !generating && (
          <div className="ai-panel__results">
            {results.map((result, i) => (
              <div className="ai-panel__result-card" key={i}>
                <div className="ai-panel__result-label">{result.label}</div>
                <p className="ai-panel__result-text">{result.text}</p>
                <div className="ai-panel__result-actions">
                  <button onClick={() => { onUseResult(result.text); onClose(); }}>
                    📝 Use
                  </button>
                  <button onClick={() => navigator.clipboard.writeText(result.text).catch(() => {})}>
                    📋 Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
