import Layout from '../components/Layout';

const CATEGORIES = [
  {
    title: 'Reply Tools',
    tools: [
      { key: 'smart_reply', icon: '✨', name: 'Smart Reply', cost: 1, desc: 'AI-powered replies' },
      { key: 'quick_actions', icon: '⚡', name: 'Quick Actions', cost: 1, desc: 'One-tap responses' },
      { key: 'funny_reply', icon: '😂', name: 'Funny Reply', cost: 1, desc: 'Humorous comebacks' },
      { key: 'personality_reply', icon: '🎭', name: 'Personality Reply', cost: 1, desc: 'Reply as a persona' },
    ],
  },
  {
    title: 'Analysis Tools',
    tools: [
      { key: 'intent_detector', icon: '👁️', name: 'Intent Detector', cost: 1, desc: 'Read hidden intent' },
      { key: 'chat_analyzer', icon: '📊', name: 'Chat Analyzer', cost: 3, desc: 'Full chat analysis' },
      { key: 'communication_score', icon: '📈', name: 'Comm. Score', cost: 1, desc: 'Rate your message' },
      { key: 'expose_chat', icon: '💣', name: 'Expose My Chat', cost: 1, desc: 'Honest chat truths' },
    ],
  },
  {
    title: 'Transformation Tools',
    tools: [
      { key: 'tone_transformer', icon: '🎚️', name: 'Tone Transform', cost: 1, desc: 'Change tone & style' },
      { key: 'message_improver', icon: '📝', name: 'Msg Improver', cost: 1, desc: 'Fix & enhance text' },
      { key: 'emotion_flip', icon: '🔄', name: 'Emotion Flip', cost: 1, desc: 'Transform emotions' },
      { key: 'roast_my_text', icon: '🔥', name: 'Roast My Text', cost: 1, desc: 'Get roasted brutally' },
    ],
  },
];

export default function Tools() {
  const handleToolClick = (tool) => {
    // Will navigate to dedicated tool view later
    alert(`Opening ${tool.name}... (Full tool view coming soon)`);
  };

  return (
    <Layout activeTab="tools">
      <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 800, marginBottom: '4px' }}>
        All Tools
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
        Every AI feature at your fingertips
      </p>

      {CATEGORIES.map((cat) => (
        <div key={cat.title} className="tools-category">
          <div className="section-label">{cat.title}</div>
          <div className="tools-grid">
            {cat.tools.map((tool) => (
              <button
                key={tool.key}
                className="tool-card"
                onClick={() => handleToolClick(tool)}
              >
                <span className="tool-card__icon">{tool.icon}</span>
                <span className="tool-card__name">{tool.name}</span>
                <span className="tool-card__cost">{tool.cost} ⚡ credit{tool.cost > 1 ? 's' : ''}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </Layout>
  );
}
