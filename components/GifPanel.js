import { useState, useRef, useCallback } from 'react';

// ============================================
// GIF PANEL — GIPHY Search + AI Context GIFs
// ============================================

// GIPHY public beta key for development — replace with your own for production
const GIPHY_API_KEY = 'r9FLcosKXwqaBKtDzBWw2va8jVEGfQpW';
const GIPHY_SEARCH_URL = 'https://api.giphy.com/v1/gifs/search';
const GIPHY_TRENDING_URL = 'https://api.giphy.com/v1/gifs/trending';

// Context → search term mapping for AI suggestions
const CONTEXT_MAP = {
  'happy': 'happy dance', 'sad': 'crying', 'angry': 'angry', 'love': 'love heart',
  'miss': 'miss you', 'tired': 'tired exhausted', 'hungry': 'hungry food',
  'laugh': 'laughing hard', 'lol': 'laughing', 'haha': 'funny laugh',
  'wow': 'amazed wow', 'cool': 'cool sunglasses', 'fire': 'fire lit',
  'thank': 'thank you grateful', 'sorry': 'sorry apologize', 'congrats': 'congratulations celebrate',
  'birthday': 'happy birthday', 'morning': 'good morning', 'night': 'good night sleep',
  'party': 'party celebrate', 'done': 'done mic drop', 'bye': 'goodbye wave',
  'yes': 'yes excited', 'no': 'no nope', 'ok': 'ok thumbs up', 'wait': 'waiting',
  'what': 'confused what', 'why': 'why confused', 'how': 'thinking how',
  'scared': 'scared afraid', 'excited': 'excited jumping', 'bored': 'bored yawn',
  'confused': 'confused', 'pray': 'praying', 'cry': 'crying tears',
  'run': 'running fast', 'eat': 'eating food', 'sleep': 'sleeping zzz',
  'work': 'working hard', 'study': 'studying books', 'dance': 'dance moves',
  'think': 'thinking hmm', 'idea': 'idea lightbulb', 'money': 'money rain',
  'meeting': 'boring meeting', 'useless': 'facepalm', 'stress': 'stressed out',
  'chill': 'relax chill', 'vibe': 'vibing', 'slay': 'slay queen',
};

function getContextSearch(text) {
  if (!text) return '';
  const lower = text.toLowerCase();
  for (const [keyword, search] of Object.entries(CONTEXT_MAP)) {
    if (lower.includes(keyword)) return search;
  }
  return '';
}

export default function GifPanel({ isOpen, onClose, onSelectGif, text }) {
  const [query, setQuery] = useState('');
  const [gifs, setGifs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('trending'); // trending | search | context
  const [contextGifs, setContextGifs] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const debounceRef = useRef(null);

  const searchGifs = useCallback(async (searchQuery, isContext = false) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const url = `${GIPHY_SEARCH_URL}?api_key=${GIPHY_API_KEY}&q=${encodeURIComponent(searchQuery)}&limit=20&rating=pg-13&lang=en`;
      const res = await fetch(url);
      const data = await res.json();
      const results = (data.data || []).map((g) => ({
        id: g.id,
        url: g.images?.fixed_height?.url || g.images?.original?.url,
        preview: g.images?.fixed_height_small?.url || g.images?.preview_gif?.url,
        width: parseInt(g.images?.fixed_height?.width || 200),
        height: parseInt(g.images?.fixed_height?.height || 200),
        title: g.title,
      }));
      if (isContext) {
        setContextGifs(results);
      } else {
        setGifs(results);
        setHasSearched(true);
      }
    } catch (err) {
      console.error('GIPHY search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTrending = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${GIPHY_TRENDING_URL}?api_key=${GIPHY_API_KEY}&limit=20&rating=pg-13`;
      const res = await fetch(url);
      const data = await res.json();
      const results = (data.data || []).map((g) => ({
        id: g.id,
        url: g.images?.fixed_height?.url || g.images?.original?.url,
        preview: g.images?.fixed_height_small?.url || g.images?.preview_gif?.url,
        width: parseInt(g.images?.fixed_height?.width || 200),
        height: parseInt(g.images?.fixed_height?.height || 200),
        title: g.title,
      }));
      setGifs(results);
    } catch (err) {
      console.error('GIPHY trending error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load trending on open
  const handleOpen = () => {
    if (gifs.length === 0) loadTrending();
    // Load context suggestions
    const contextSearch = getContextSearch(text);
    if (contextSearch) {
      searchGifs(contextSearch, true);
      setMode('context');
    }
  };

  if (!isOpen) return null;
  if (gifs.length === 0 && !loading && !hasSearched) handleOpen();

  const handleSearch = (value) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length >= 2) {
      debounceRef.current = setTimeout(() => {
        setMode('search');
        searchGifs(value);
      }, 400);
    }
  };

  const displayGifs = mode === 'context' && contextGifs.length > 0 ? contextGifs : gifs;

  return (
    <>
      <div className="gif-overlay" onClick={onClose} />
      <div className="gif-panel">
        <div className="gif-panel__handle" />

        {/* Search */}
        <div className="gif-panel__search">
          <input
            type="text"
            placeholder="🔍 Search GIFs..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            className="gif-panel__input"
          />
        </div>

        {/* Mode Tabs */}
        <div className="gif-panel__tabs">
          <button
            className={`gif-panel__tab ${mode === 'trending' ? 'gif-panel__tab--active' : ''}`}
            onClick={() => { setMode('trending'); if (gifs.length === 0) loadTrending(); }}
          >🔥 Trending</button>
          {contextGifs.length > 0 && (
            <button
              className={`gif-panel__tab ${mode === 'context' ? 'gif-panel__tab--active' : ''}`}
              onClick={() => setMode('context')}
            >🎯 For You</button>
          )}
          {hasSearched && (
            <button
              className={`gif-panel__tab ${mode === 'search' ? 'gif-panel__tab--active' : ''}`}
              onClick={() => setMode('search')}
            >🔍 Results</button>
          )}
        </div>

        {/* GIF Grid */}
        <div className="gif-panel__grid">
          {loading ? (
            <div className="gif-panel__loading">
              <span className="gif-panel__loading-icon">🎞️</span>
              Loading GIFs...
            </div>
          ) : displayGifs.length > 0 ? (
            displayGifs.map((gif) => (
              <button
                key={gif.id}
                className="gif-card"
                onClick={() => { onSelectGif(gif.url); onClose(); }}
                title={gif.title}
              >
                <img src={gif.preview || gif.url} alt={gif.title} loading="lazy" />
              </button>
            ))
          ) : (
            <div className="gif-panel__empty">
              {query ? 'No GIFs found. Try a different search.' : 'Search for GIFs above ☝️'}
            </div>
          )}
        </div>

        <div className="gif-panel__powered">Powered by GIPHY</div>
      </div>
    </>
  );
}
