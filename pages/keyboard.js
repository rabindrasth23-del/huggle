import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/router';
import { FONT_STYLES, FONT_CATEGORIES, FONT_COUNT, getStylesByCategory, transformKeyLabel } from '../lib/fontStyles';

// ── Try importing auth (works in standalone if unavailable) ──
let useAuthHook, useCreditsHook;
try {
  const appMod = require('./_app');
  useAuthHook = appMod.useAuth;
  useCreditsHook = appMod.useCredits;
} catch (e) { /* standalone mode */ }

// ═══════════════════════════════════════════════════════════════
// KEYBOARD LAYOUTS
// ═══════════════════════════════════════════════════════════════

const LAYOUTS = {
  letters: [
    ['q','w','e','r','t','y','u','i','o','p'],
    ['a','s','d','f','g','h','j','k','l'],
    ['⇧','z','x','c','v','b','n','m','⌫'],
  ],
  numbers: [
    ['1','2','3','4','5','6','7','8','9','0'],
    ['-','/',':',';','(',')','$','&','@','"'],
    ['#+=','.',`'`,',','?','!','⌫'],
  ],
  symbols: [
    ['[',']','{','}','#','%','^','*','+','='],
    ['_','\\','|','~','<','>','€','£','¥','•'],
    ['123','.',',','?','!',`'`,'⌫'],
  ],
};

// ═══════════════════════════════════════════════════════════════
// EMOJI DATA
// ═══════════════════════════════════════════════════════════════

const EMOJI_CATS = {
  '😀 Smileys': ['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','😊','😇','🥰','😍','🤩','😘','😗','☺️','😚','😙','🥲','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🥵','🥶','🥴','😵','🤯','🤠','🥳','🥸','😎','🤓','🧐'],
  '❤️ Hearts': ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❤️‍🔥','❤️‍🩹','❣️','💕','💞','💓','💗','💖','💘','💝','💟','♥️','🫶','💑','💏','😻','💌','💍','🫀','❤️‍🩹'],
  '👋 Hands': ['👋','🤚','🖐️','✋','🖖','👌','🤌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','🖕','👇','☝️','👍','👎','✊','👊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏'],
  '🐶 Animals': ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🙈','🙉','🙊','🐒','🐔','🐧','🐦','🐤','🦆','🦅','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🦋','🐌','🐞'],
  '🍔 Food': ['🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🍒','🍑','🥭','🍍','🥝','🍅','🥑','🥦','🌽','🥕','🍞','🧀','🥚','🍳','🍗','🍖','🌭','🍔','🍟','🍕','🥪','🌮','🍝','🍜','🍣','🍩','🍰','🎂','🍫','☕'],
  '⚽ Activity': ['⚽','🏀','🏈','⚾','🎾','🏐','🏉','🎱','🏓','🏸','🥊','🏆','🥇','🎮','🕹️','🎲','🎯','🎳','🎰','🏋️','🚴','🏄','🏊','🤸','⛷️'],
  '💡 Objects': ['💡','🔦','💎','🔑','🔒','📱','💻','⌨️','🖥️','📸','📺','⏰','⌚','💰','💳','📧','📦','📝','📊','✂️','📚','📖','🎁','🏠','🚗','✈️','🚀','⛵'],
  '🏳️ Flags': ['🏳️','🏴','🏁','🚩','🏳️‍🌈','🏳️‍⚧️','🇺🇸','🇬🇧','🇨🇦','🇦🇺','🇩🇪','🇫🇷','🇯🇵','🇰🇷','🇨🇳','🇮🇳','🇧🇷','🇲🇽','🇪🇸','🇮🇹','🇷🇺','🇳🇵'],
};

// ═══════════════════════════════════════════════════════════════
// AI TOOL CHIPS
// ═══════════════════════════════════════════════════════════════

const AI_TOOLS = [
  { icon: '✨', label: 'AI Tools', accent: true },
  { icon: '💬', label: 'Smart Reply' },
  { icon: '✍️', label: 'Rewrite' },
  { icon: '🌐', label: 'Translate' },
  { icon: '🎚️', label: 'Tone' },
  { icon: '📝', label: 'Summarize' },
  { icon: '🔥', label: 'Roast' },
  { icon: '😂', label: 'Funny' },
  { icon: '📝', label: 'Improve' },
  { icon: '🔮', label: 'Predict' },
];

// ═══════════════════════════════════════════════════════════════
// SMART SUGGESTIONS
// ═══════════════════════════════════════════════════════════════

const SUGGESTIONS = {
  '': ['Hello', 'Hey', 'Hi there'],
  'h': ['hello', 'hey', 'how'],
  'he': ['hello', 'hey', 'help'],
  'hel': ['hello', 'help', 'held'],
  'i': ['I', 'is', 'it'],
  'th': ['the', 'that', 'this'],
  'w': ['what', 'when', 'where'],
  'y': ['you', 'your', 'yes'],
};

function getSuggestions(text) {
  if (!text) return SUGGESTIONS[''];
  const words = text.trim().split(/\s+/);
  const lastWord = (words[words.length - 1] || '').toLowerCase();
  for (let len = Math.min(lastWord.length, 3); len >= 1; len--) {
    const prefix = lastWord.slice(0, len);
    if (SUGGESTIONS[prefix]) return SUGGESTIONS[prefix];
  }
  return ['the', 'and', 'is'];
}

// ═══════════════════════════════════════════════════════════════
// MAIN KEYBOARD COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function HuggleKeyboard() {
  const router = useRouter();

  // Auth (optional)
  let user = null, credits = null;
  try {
    if (useAuthHook) { const auth = useAuthHook(); user = auth?.user; }
    if (useCreditsHook) { const cc = useCreditsHook(); credits = cc?.credits; }
  } catch {}

  // ── Core State ──
  const [text, setText] = useState('');
  const [isShift, setIsShift] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [kbMode, setKbMode] = useState('letters');
  const [panel, setPanel] = useState('keyboard');
  const [styleIdx, setStyleIdx] = useState(0);
  const [styleCat, setStyleCat] = useState('all');
  const [emojiCat, setEmojiCat] = useState(Object.keys(EMOJI_CATS)[0]);
  const [theme, setTheme] = useState('dark');
  const [copied, setCopied] = useState(false);
  const [isMobile, setIsMobile] = useState(true);
  const [pressedKey, setPressedKey] = useState(null);
  const [isTyping, setIsTyping] = useState(false);

  const textAreaRef = useRef(null);
  const typingTimeout = useRef(null);

  // ── Responsive detection ──
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 900);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // ── Typing indicator ──
  const triggerTyping = useCallback(() => {
    setIsTyping(true);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => setIsTyping(false), 1200);
  }, []);

  // ── Current style ──
  const currentStyle = FONT_STYLES[styleIdx] || FONT_STYLES[0];

  // ── Styled output text ──
  const styledText = useMemo(() => {
    if (!text) return '';
    try { return currentStyle.transform(text); }
    catch { return text; }
  }, [text, styleIdx]);

  // ── Filtered font styles ──
  const filteredStyles = useMemo(() => getStylesByCategory(styleCat), [styleCat]);

  // ── Suggestions ──
  const suggestions = useMemo(() => getSuggestions(text), [text]);

  // ── Keyboard rows ──
  const rows = LAYOUTS[kbMode] || LAYOUTS.letters;
  const shouldUpper = isShift || capsLock;

  // ═══════════════════════════════════════
  // KEY HANDLERS
  // ═══════════════════════════════════════

  const handleKeyPress = useCallback((key) => {
    setPressedKey(key);
    setTimeout(() => setPressedKey(null), 180);
    triggerTyping();

    if (key === '⌫') { setText(t => t.slice(0, -1)); return; }
    if (key === '⇧') {
      if (capsLock) { setCapsLock(false); setIsShift(false); }
      else if (isShift) { setCapsLock(true); }
      else { setIsShift(true); }
      return;
    }
    if (key === '?123' || key === '123') { setKbMode('numbers'); return; }
    if (key === '#+=') { setKbMode('symbols'); return; }
    if (key === 'ABC') { setKbMode('letters'); return; }

    const char = shouldUpper ? key.toUpperCase() : key;
    setText(t => t + char);
    if (isShift && !capsLock) setIsShift(false);
  }, [isShift, capsLock, shouldUpper, triggerTyping]);

  const handleSpace = useCallback(() => {
    setPressedKey('space');
    setTimeout(() => setPressedKey(null), 180);
    setText(t => t + ' ');
    triggerTyping();
  }, [triggerTyping]);

  const handleEnter = useCallback(() => {
    setPressedKey('enter');
    setTimeout(() => setPressedKey(null), 180);
    setText(t => t + '\n');
    triggerTyping();
  }, [triggerTyping]);

  const insertSuggestion = useCallback((word) => {
    setText(t => {
      const trimmed = t.trimEnd();
      const words = trimmed.split(/\s+/);
      words[words.length - 1] = word;
      return words.join(' ') + ' ';
    });
    triggerTyping();
  }, [triggerTyping]);

  const insertEmoji = useCallback((emoji) => {
    setText(t => t + emoji);
    triggerTyping();
  }, [triggerTyping]);

  const copyText = useCallback(async () => {
    const output = styledText || text;
    if (!output) return;
    try { await navigator.clipboard.writeText(output); }
    catch {
      const ta = document.createElement('textarea');
      ta.value = output;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [styledText, text]);

  const getKeyDisplay = useCallback((key) => {
    if (['⌫','⇧','?123','ABC','#+=','123'].includes(key)) return key;
    const char = shouldUpper ? key.toUpperCase() : key;
    return transformKeyLabel(char, currentStyle);
  }, [shouldUpper, currentStyle]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const selectStyle = (idx) => {
    const style = filteredStyles[idx];
    const globalIdx = FONT_STYLES.findIndex(s => s.key === style.key);
    setStyleIdx(globalIdx >= 0 ? globalIdx : 0);
  };

  // ═══════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════

  const emojiKeys = Object.keys(EMOJI_CATS);

  return (
    <div className={`hk-page ${isMobile ? '' : 'hk-page--desktop'}`} data-theme={theme}>

      {/* ═══ HEADER ═══ */}
      <header className="hk-header">
        <button className="hk-header__back" onClick={() => router.push('/')} aria-label="Back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        </button>
        <div className="hk-header__title">
          <span className="hk-header__logo">Huggle</span>
          <span className="hk-header__sub">Keyboard</span>
          <span className="hk-header__badge">{FONT_COUNT} Fonts</span>
        </div>
        <div className="hk-header__actions">
          <button className="hk-header__btn" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button className="hk-header__btn" aria-label="Language">🌐</button>
          {credits && (
            <div className="hk-header__credits">⚡ {credits.current_balance ?? '∞'}</div>
          )}
        </div>
      </header>

      {/* ═══ MAIN LAYOUT ═══ */}
      <div className={`hk-layout ${isMobile ? '' : 'hk-layout--split'}`}>

        {/* ═══ LEFT: Text Editor + AI Tools ═══ */}
        <div className="hk-editor">
          <div className={`hk-preview ${isTyping ? 'hk-preview--typing' : ''}`}>
            <div className="hk-preview__header">
              <span className="hk-preview__label">
                {currentStyle.key !== 'normal' ? `✦ ${currentStyle.name}` : '✦ Your Text'}
              </span>
              <div className="hk-preview__actions">
                <button
                  className={`hk-preview__copy ${copied ? 'hk-preview__copy--done' : ''}`}
                  onClick={copyText}
                  disabled={!text.trim()}
                >
                  {copied ? '✓ Copied!' : '📋 Copy'}
                </button>
                <button
                  className="hk-preview__clear"
                  onClick={() => setText('')}
                  disabled={!text.trim()}
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="hk-preview__body" onClick={() => textAreaRef.current?.focus()}>
              {styledText || <span className="hk-preview__placeholder">Start typing to see your styled text...</span>}
            </div>
            <textarea
              ref={textAreaRef}
              className="hk-preview__input"
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder=""
            />
          </div>

          {/* AI Tools Bar */}
          <div className="hk-ai-bar">
            {AI_TOOLS.map((tool, i) => (
              <button
                key={i}
                className={`hk-ai-chip ${tool.accent ? 'hk-ai-chip--accent' : ''}`}
                disabled={!text.trim() && !tool.accent}
              >
                <span>{tool.icon}</span>
                <span>{tool.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ═══ RIGHT: Keyboard Area ═══ */}
        <div className="hk-keyboard-area">

          {/* Font Category Tabs */}
          <div className="hk-cat-tabs">
            {FONT_CATEGORIES.map(cat => (
              <button
                key={cat.key}
                className={`hk-cat-tab ${styleCat === cat.key ? 'hk-cat-tab--active' : ''}`}
                onClick={() => setStyleCat(cat.key)}
              >
                <span className="hk-cat-tab__icon">{cat.icon}</span>
                <span className="hk-cat-tab__label">{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Font Style Strip */}
          <div className="hk-style-strip">
            {filteredStyles.map((style, idx) => (
              <button
                key={style.key}
                className={`hk-style-chip ${FONT_STYLES[styleIdx]?.key === style.key ? 'hk-style-chip--active' : ''}`}
                onClick={() => selectStyle(idx)}
              >
                <span className="hk-style-chip__preview">{style.label}</span>
                <span className="hk-style-chip__name">{style.name}</span>
              </button>
            ))}
          </div>

          {/* Suggestions Bar */}
          {panel === 'keyboard' && (
            <div className="hk-suggest-bar">
              {suggestions.map((word, i) => (
                <button key={`${word}-${i}`} className="hk-suggest" onClick={() => insertSuggestion(word)}>
                  {word}
                </button>
              ))}
            </div>
          )}

          {/* Keyboard Panel */}
          {panel === 'keyboard' && (
            <div className="hk-keyboard">
              {rows.map((row, ri) => (
                <div className="hk-row" key={ri}>
                  {row.map(key => {
                    const isSpecial = ['⌫','⇧','?123','ABC','#+=','123'].includes(key);
                    const isShiftKey = key === '⇧';
                    const isBackspace = key === '⌫';
                    const isModeSwitch = ['?123','ABC','#+=','123'].includes(key);

                    return (
                      <button
                        key={key}
                        className={`hk-key ${
                          isShiftKey ? (capsLock ? 'hk-key--caps' : isShift ? 'hk-key--shift-on' : 'hk-key--shift') :
                          isBackspace ? 'hk-key--backspace' :
                          isModeSwitch ? 'hk-key--mode' :
                          ''
                        } ${pressedKey === key ? 'hk-key--pressed' : ''}`}
                        onClick={() => handleKeyPress(key)}
                      >
                        {isBackspace ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 002-2V6a2 2 0 00-2-2z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/></svg>
                        ) : isShiftKey ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill={capsLock ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l10 12h-6v8H8v-8H2z"/></svg>
                        ) : isModeSwitch ? (
                          kbMode === 'letters' ? '?123' : kbMode === 'numbers' ? '#+=': 'ABC'
                        ) : (
                          getKeyDisplay(key)
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}

              {/* Bottom Row */}
              <div className="hk-row hk-row--bottom">
                <button className="hk-key hk-key--mode" onClick={() => {
                  if (kbMode === 'letters') setKbMode('numbers');
                  else setKbMode('letters');
                }}>
                  {kbMode === 'letters' ? '?123' : 'ABC'}
                </button>
                <button className="hk-key hk-key--emoji" onClick={() => setPanel(panel === 'emoji' ? 'keyboard' : 'emoji')}>
                  😀
                </button>
                <button
                  className={`hk-key hk-key--space ${pressedKey === 'space' ? 'hk-key--pressed' : ''}`}
                  onClick={handleSpace}
                >
                  space
                </button>
                <button className="hk-key" onClick={() => { setPressedKey('.'); setTimeout(() => setPressedKey(null), 180); setText(t => t + '.'); triggerTyping(); }}>.</button>
                <button
                  className={`hk-key hk-key--enter ${pressedKey === 'enter' ? 'hk-key--pressed' : ''}`}
                  onClick={handleEnter}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 10l-5 5 5 5"/><path d="M20 4v7a4 4 0 01-4 4H4"/></svg>
                </button>
              </div>
            </div>
          )}

          {/* Emoji Panel */}
          {panel === 'emoji' && (
            <div className="hk-emoji-panel">
              <div className="hk-emoji-cats">
                {emojiKeys.map(cat => (
                  <button
                    key={cat}
                    className={`hk-emoji-cat ${emojiCat === cat ? 'hk-emoji-cat--active' : ''}`}
                    onClick={() => setEmojiCat(cat)}
                  >
                    {cat.split(' ')[0]}
                  </button>
                ))}
              </div>
              <div className="hk-emoji-grid">
                {(EMOJI_CATS[emojiCat] || []).map((emoji, i) => (
                  <button key={i} className="hk-emoji-btn" onClick={() => insertEmoji(emoji)}>
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Font Styles Gallery */}
          {panel === 'styles' && (
            <div className="hk-styles-panel">
              <div className="hk-styles-header">
                <span>𝐀𝐚 All {FONT_COUNT} Font Styles</span>
              </div>
              <div className="hk-styles-grid">
                {FONT_STYLES.map((style, idx) => (
                  <button
                    key={style.key}
                    className={`hk-style-card ${styleIdx === idx ? 'hk-style-card--active' : ''}`}
                    onClick={() => { setStyleIdx(idx); setPanel('keyboard'); }}
                  >
                    <span className="hk-style-card__preview">{style.label}</span>
                    <span className="hk-style-card__name">{style.name}</span>
                    <span className="hk-style-card__cat">{style.cat}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* AI Panel */}
          {panel === 'ai' && (
            <div className="hk-ai-panel">
              <div className="hk-ai-panel__header">🤖 AI Features</div>
              <div className="hk-ai-panel__grid">
                {AI_TOOLS.map((tool, i) => (
                  <button key={i} className="hk-ai-panel__card">
                    <span className="hk-ai-panel__icon">{tool.icon}</span>
                    <span className="hk-ai-panel__label">{tool.label}</span>
                  </button>
                ))}
              </div>
              <p className="hk-ai-panel__note">AI features require credits. Type a message first, then select a tool.</p>
            </div>
          )}

          {/* Panel Tabs */}
          <div className="hk-panel-tabs">
            <button className={`hk-panel-tab ${panel === 'keyboard' ? 'hk-panel-tab--active' : ''}`} onClick={() => setPanel('keyboard')}>
              <span>⌨️</span><span>Keys</span>
            </button>
            <button className={`hk-panel-tab ${panel === 'emoji' ? 'hk-panel-tab--active' : ''}`} onClick={() => setPanel('emoji')}>
              <span>😀</span><span>Emoji</span>
            </button>
            <button className={`hk-panel-tab ${panel === 'styles' ? 'hk-panel-tab--active' : ''}`} onClick={() => setPanel('styles')}>
              <span>𝐀𝐚</span><span>Fonts</span>
            </button>
            <button className={`hk-panel-tab ${panel === 'ai' ? 'hk-panel-tab--active' : ''}`} onClick={() => setPanel('ai')}>
              <span>🤖</span><span>AI</span>
            </button>
          </div>

        </div>
      </div>

      {/* ═══ INSTALL BANNER ═══ */}
      <div className="hk-install-banner" onClick={() => router.push('/download')}>
        <span>📲 Install Huggle Keyboard on your device</span>
        <span className="hk-install-banner__arrow">→</span>
      </div>
    </div>
  );
}
