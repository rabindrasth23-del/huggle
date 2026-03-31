import { useState } from 'react';

// ============================================
// EMOJI AI PANEL
// AI-powered emoji prediction & combos
// ============================================

// Quick emoji combos for common emotions
const EMOJI_COMBOS = {
  happy: { emojis: '😊✨🥰', label: 'Happy Vibes' },
  sad: { emojis: '😢💔🥺', label: 'Feeling Sad' },
  angry: { emojis: '😤🔥💢', label: 'Angry Mode' },
  love: { emojis: '❤️😍💕', label: 'In Love' },
  laugh: { emojis: '😂🤣💀', label: 'Dying Laughing' },
  cool: { emojis: '😎🔥💯', label: 'Feeling Cool' },
  party: { emojis: '🎉🥳🎊', label: 'Party Time' },
  shocked: { emojis: '😱🤯😮', label: 'Shocked' },
  tired: { emojis: '😩😴💤', label: 'So Tired' },
  confused: { emojis: '🤔😕❓', label: 'Confused' },
  celebrate: { emojis: '🏆🎊🥇', label: 'Winning' },
  food: { emojis: '🍕😋🤤', label: 'Hungry' },
  music: { emojis: '🎵🎧🎶', label: 'Vibing' },
  money: { emojis: '💰🤑💸', label: 'Money Moves' },
  work: { emojis: '💼💻📊', label: 'Work Mode' },
  prayer: { emojis: '🙏✝️🕊️', label: 'Blessed' },
  travel: { emojis: '✈️🌍🏖️', label: 'Travel' },
  fire: { emojis: '🔥⚡💫', label: 'On Fire' },
  think: { emojis: '🧠💡🤔', label: 'Thinking' },
  sleep: { emojis: '😴🌙💤', label: 'Sleepy' },
};

// Trending emoji combos
const TRENDING = [
  { emojis: '💀😭', label: 'Dead' },
  { emojis: '🫠🥲', label: 'Fine...' },
  { emojis: '🤡💀', label: 'Clown moment' },
  { emojis: '🫶✨', label: 'Grateful' },
  { emojis: '🗿💀', label: 'Bruh' },
  { emojis: '😈🔥', label: 'Villain arc' },
  { emojis: '🥰🫡', label: 'Yes sir' },
  { emojis: '💅✨', label: 'Slay' },
  { emojis: '🤌💋', label: 'Chef kiss' },
  { emojis: '⚡🏃', label: 'Running' },
];

export default function EmojiAIPanel({ isOpen, onClose, text, onInsertEmoji, contextEmojis, onEmojifyText, generating }) {
  const [activeSection, setActiveSection] = useState('predict');

  if (!isOpen) return null;

  return (
    <>
      <div className="emoji-ai-overlay" onClick={onClose} />
      <div className="emoji-ai-panel">
        <div className="emoji-ai-panel__handle" />

        {/* Section Tabs */}
        <div className="emoji-ai-tabs">
          <button
            className={`emoji-ai-tab ${activeSection === 'predict' ? 'emoji-ai-tab--active' : ''}`}
            onClick={() => setActiveSection('predict')}
          >
            🎯 Predict
          </button>
          <button
            className={`emoji-ai-tab ${activeSection === 'combos' ? 'emoji-ai-tab--active' : ''}`}
            onClick={() => setActiveSection('combos')}
          >
            🔗 Combos
          </button>
          <button
            className={`emoji-ai-tab ${activeSection === 'trending' ? 'emoji-ai-tab--active' : ''}`}
            onClick={() => setActiveSection('trending')}
          >
            🔥 Trending
          </button>
          <button
            className={`emoji-ai-tab ${activeSection === 'emojify' ? 'emoji-ai-tab--active' : ''}`}
            onClick={() => setActiveSection('emojify')}
          >
            ✨ Emojify
          </button>
        </div>

        {/* Predict Section — AI-suggested emojis based on text */}
        {activeSection === 'predict' && (
          <div className="emoji-ai-section">
            <div className="emoji-ai-section__title">Suggested for your text</div>
            {contextEmojis && contextEmojis.length > 0 ? (
              <div className="emoji-ai-predict-grid">
                {contextEmojis.map((emoji, i) => (
                  <button
                    key={i}
                    className="emoji-ai-predict-btn"
                    onClick={() => onInsertEmoji(emoji)}
                  >
                    <span className="emoji-ai-predict-btn__emoji">{emoji}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="emoji-ai-empty">
                Type something first — AI will suggest matching emojis ✨
              </div>
            )}
          </div>
        )}

        {/* Combos Section */}
        {activeSection === 'combos' && (
          <div className="emoji-ai-section">
            <div className="emoji-ai-section__title">Quick Emoji Combos</div>
            <div className="emoji-ai-combos-grid">
              {Object.entries(EMOJI_COMBOS).map(([key, combo]) => (
                <button
                  key={key}
                  className="emoji-ai-combo-card"
                  onClick={() => onInsertEmoji(combo.emojis)}
                >
                  <span className="emoji-ai-combo-card__emojis">{combo.emojis}</span>
                  <span className="emoji-ai-combo-card__label">{combo.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Trending Section */}
        {activeSection === 'trending' && (
          <div className="emoji-ai-section">
            <div className="emoji-ai-section__title">🔥 Trending Combos</div>
            <div className="emoji-ai-trending-list">
              {TRENDING.map((item, i) => (
                <button
                  key={i}
                  className="emoji-ai-trending-chip"
                  onClick={() => onInsertEmoji(item.emojis)}
                >
                  <span className="emoji-ai-trending-chip__emojis">{item.emojis}</span>
                  <span className="emoji-ai-trending-chip__label">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Emojify Section */}
        {activeSection === 'emojify' && (
          <div className="emoji-ai-section">
            <div className="emoji-ai-section__title">✨ Emojify Your Text</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
              AI will sprinkle relevant emojis throughout your text to make it more expressive.
            </p>
            {text?.trim() ? (
              <button
                className="btn btn--primary btn--full"
                onClick={onEmojifyText}
                disabled={generating}
              >
                {generating ? '⏳ Emojifying...' : '✨ Emojify My Text'}
              </button>
            ) : (
              <div className="emoji-ai-empty">
                Type something first to emojify it 😊
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
