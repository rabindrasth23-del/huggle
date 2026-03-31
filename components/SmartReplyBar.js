import { useState } from 'react';

// ============================================
// SMART REPLY BAR
// Context-aware one-tap reply suggestions
// ============================================

const TONES = [
  { key: 'formal', icon: '💼', label: 'Formal' },
  { key: 'casual', icon: '😊', label: 'Casual' },
  { key: 'sarcastic', icon: '😏', label: 'Sarcastic' },
  { key: 'friendly', icon: '🤗', label: 'Friendly' },
  { key: 'flirty', icon: '💕', label: 'Flirty' },
  { key: 'professional', icon: '📧', label: 'Pro' },
];

export default function SmartReplyBar({ onSelectReply, replies = [], generating, onGenerateReplies, text }) {
  const [selectedTone, setSelectedTone] = useState('casual');
  const [expanded, setExpanded] = useState(false);

  const handleToneChange = (tone) => {
    setSelectedTone(tone);
    if (text?.trim()) {
      onGenerateReplies(tone);
    }
  };

  if (!text?.trim()) return null;

  return (
    <div className="smart-reply-bar">
      {/* Tone Selector */}
      <div className="smart-reply-tones">
        {TONES.map((tone) => (
          <button
            key={tone.key}
            className={`smart-reply-tone ${selectedTone === tone.key ? 'smart-reply-tone--active' : ''}`}
            onClick={() => handleToneChange(tone.key)}
          >
            <span>{tone.icon}</span>
            <span>{tone.label}</span>
          </button>
        ))}
      </div>

      {/* Reply Chips */}
      {generating ? (
        <div className="smart-reply-loading">
          <span className="smart-reply-loading__dot" />
          <span className="smart-reply-loading__dot" />
          <span className="smart-reply-loading__dot" />
          <span style={{ marginLeft: '8px', fontSize: '0.78rem' }}>Generating replies...</span>
        </div>
      ) : replies.length > 0 ? (
        <div className="smart-reply-chips">
          {replies.map((reply, i) => (
            <button
              key={i}
              className="smart-reply-chip"
              onClick={() => onSelectReply(reply.text)}
              title={reply.text}
            >
              <span className="smart-reply-chip__preview">
                {reply.text?.substring(0, 60)}{reply.text?.length > 60 ? '...' : ''}
              </span>
              <span className="smart-reply-chip__tone">{reply.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <button
          className="smart-reply-generate"
          onClick={() => onGenerateReplies(selectedTone)}
          disabled={!text?.trim()}
        >
          ✨ Generate Smart Replies
        </button>
      )}
    </div>
  );
}
