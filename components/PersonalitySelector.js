import { useState, useEffect } from 'react';

// ============================================
// PERSONALITY SELECTOR
// Switchable personality modes for AI outputs
// ============================================

const PERSONALITIES = [
  {
    key: 'default',
    icon: '🌟',
    name: 'Default',
    desc: 'Balanced & natural',
    color: '#3b82f6',
    traits: 'Clear, warm, helpful',
  },
  {
    key: 'student',
    icon: '🎓',
    name: 'Student',
    desc: 'Quick & casual notes',
    color: '#22c55e',
    traits: 'Casual, abbreviations, concise',
  },
  {
    key: 'professional',
    icon: '💼',
    name: 'Professional',
    desc: 'Formal & polished',
    color: '#6366f1',
    traits: 'Formal, precise, corporate',
  },
  {
    key: 'creator',
    icon: '🎨',
    name: 'Creator',
    desc: 'Trendy & catchy',
    color: '#ec4899',
    traits: 'Social media style, hashtags, trendy',
  },
  {
    key: 'gamer',
    icon: '🎮',
    name: 'Gamer',
    desc: 'Fast & slang-heavy',
    color: '#f59e0b',
    traits: 'Gaming slang, abbreviations, hype',
  },
  {
    key: 'savage',
    icon: '😈',
    name: 'Savage',
    desc: 'Bold & unapologetic',
    color: '#ef4444',
    traits: 'Witty, sarcastic, alpha energy',
  },
  {
    key: 'romantic',
    icon: '💕',
    name: 'Romantic',
    desc: 'Sweet & charming',
    color: '#f472b6',
    traits: 'Soft, poetic, flirty, charming',
  },
  {
    key: 'ceo',
    icon: '👑',
    name: 'CEO',
    desc: 'Commanding & direct',
    color: '#fbbf24',
    traits: 'Authority, minimal, high-status',
  },
];

export default function PersonalitySelector({ isOpen, onClose, onSelect }) {
  const [selected, setSelected] = useState('default');

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('huggle_personality');
    if (saved) setSelected(saved);
  }, []);

  const handleSelect = (key) => {
    setSelected(key);
    localStorage.setItem('huggle_personality', key);
    onSelect(key);
  };

  const currentPersonality = PERSONALITIES.find((p) => p.key === selected);

  if (!isOpen) return null;

  return (
    <>
      <div className="personality-overlay" onClick={onClose} />
      <div className="personality-panel">
        <div className="personality-panel__handle" />
        <div className="personality-panel__header">
          <h3 className="personality-panel__title">🎭 Personality Mode</h3>
          <p className="personality-panel__subtitle">
            Choose how AI speaks for you. Affects all replies, rewrites & suggestions.
          </p>
        </div>

        {/* Current Selection */}
        <div className="personality-current" style={{ borderColor: currentPersonality?.color + '40' }}>
          <span className="personality-current__icon">{currentPersonality?.icon}</span>
          <div>
            <div className="personality-current__name">
              Active: {currentPersonality?.name}
            </div>
            <div className="personality-current__traits">{currentPersonality?.traits}</div>
          </div>
        </div>

        {/* Grid */}
        <div className="personality-grid">
          {PERSONALITIES.map((p) => (
            <button
              key={p.key}
              className={`personality-card ${selected === p.key ? 'personality-card--active' : ''}`}
              onClick={() => handleSelect(p.key)}
              style={{
                '--personality-color': p.color,
                borderColor: selected === p.key ? p.color : undefined,
              }}
            >
              <span className="personality-card__icon">{p.icon}</span>
              <span className="personality-card__name">{p.name}</span>
              <span className="personality-card__desc">{p.desc}</span>
              {selected === p.key && (
                <span className="personality-card__check">✓</span>
              )}
            </button>
          ))}
        </div>

        <button className="btn btn--primary btn--full" onClick={onClose} style={{ marginTop: '16px' }}>
          Done
        </button>
      </div>
    </>
  );
}

// Export personality data for use in prompts
export function getPersonalityPrompt(key) {
  const map = {
    default: 'Respond naturally with a balanced, warm, and helpful tone.',
    student: 'Respond like a college student — casual, quick, uses abbreviations and modern slang. Keep it short and relatable.',
    professional: 'Respond in a formal, polished, professional tone suitable for corporate communication. Be precise and articulate.',
    creator: 'Respond like a social media content creator — trendy, catchy, uses emojis and hashtags. Make it engaging and shareable.',
    gamer: 'Respond like a gamer — use gaming slang, abbreviations, hype language. Keep energy high and responses fast.',
    savage: 'Respond with bold, witty, unapologetic energy. Be sarcastic and clever. Alpha mindset. No sugarcoating.',
    romantic: 'Respond in a sweet, charming, slightly poetic way. Be warm, soft, and subtly flirty. Choose beautiful words.',
    ceo: 'Respond like a CEO — direct, commanding, minimal words, high authority. Every word should carry weight.',
  };
  return map[key] || map.default;
}

export { PERSONALITIES };
