import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from './_app';
import { getHistory, getSavedItems, toggleSaveItem, searchHistory } from '../lib/history';

const FEATURE_ICONS = {
  smart_reply: '✨',
  roast_me: '🔥',
  tone_transform: '🎚️',
  intent_detect: '👁️',
  chat_analyzer: '📊',
  expose_chat: '💣',
  how_attractive: '💖',
  personality_reply: '🎭',
  emotion_flip: '🔄',
  ab_tester: '⚖️',
  funny_reply: '😂',
  outcome_predictor: '🔮',
  message_improver: '📝',
  communication_score: '📊',
};

export default function History() {
  const [tab, setTab] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchItems();
  }, [tab, user]);

  const fetchItems = async () => {
    if (!user) return;
    setLoading(true);

    if (tab === 'saved') {
      const { data } = await getSavedItems(user.id);
      setItems(data || []);
    } else {
      const { data } = await getHistory(user.id);
      setItems(data || []);
    }
    setLoading(false);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim() || !user) return;
    setLoading(true);
    const { data } = await searchHistory(user.id, searchQuery);
    setItems(data || []);
    setLoading(false);
  };

  const handleToggleSave = async (item) => {
    await toggleSaveItem(item.id, !item.is_saved);
    fetchItems();
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <Layout activeTab="history">
      <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 800, marginBottom: '16px' }}>
        History
      </h1>

      {/* Search */}
      <div className="search-bar">
        <span className="search-bar__icon">🔍</span>
        <input
          className="search-bar__input"
          placeholder="Search history..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
      </div>

      {/* Toggle */}
      <div className="toggle-group">
        <button
          className={`toggle-btn ${tab === 'all' ? 'toggle-btn--active' : ''}`}
          onClick={() => { setTab('all'); setSearchQuery(''); }}
        >
          All History
        </button>
        <button
          className={`toggle-btn ${tab === 'saved' ? 'toggle-btn--active' : ''}`}
          onClick={() => { setTab('saved'); setSearchQuery(''); }}
        >
          🔖 Saved
        </button>
      </div>

      {/* History List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="shimmer" style={{ height: '64px' }} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">{tab === 'saved' ? '🔖' : '📜'}</div>
          <div className="empty-state__text">
            {tab === 'saved' ? 'No saved items yet' : 'No history yet. Start generating!'}
          </div>
        </div>
      ) : (
        <div className="history-list">
          {items.map((item) => (
            <div key={item.id} className="history-item">
              <span className="history-item__icon">
                {FEATURE_ICONS[item.feature_name] || '✨'}
              </span>
              <div className="history-item__content">
                <div className="history-item__text">
                  {item.input_text?.substring(0, 50)}
                  {item.input_text?.length > 50 ? '...' : ''}
                </div>
                <div className="history-item__meta">
                  {item.feature_name?.replace(/_/g, ' ')} • {formatDate(item.created_at)}
                </div>
              </div>
              <button
                className="history-item__reuse"
                onClick={() => handleToggleSave(item)}
                style={item.is_saved ? { color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)' } : {}}
              >
                {item.is_saved ? '🔖' : 'Save'}
              </button>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
