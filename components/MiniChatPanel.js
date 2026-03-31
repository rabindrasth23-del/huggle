import { useState, useRef, useEffect } from 'react';

// ============================================
// MINI CHAT PANEL
// ChatGPT-style AI chat inside the keyboard
// ============================================

export default function MiniChatPanel({ isOpen, onClose, onInsertText, credits, onGenerate }) {
  const [messages, setMessages] = useState([
    { role: 'ai', text: '👋 Hi! I\'m your AI assistant. Ask me anything — write emails, get captions, brainstorm ideas, or just chat!' },
  ]);
  const [input, setInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const QUICK_PROMPTS = [
    { icon: '✉️', label: 'Write an email', prompt: 'Write a professional email about ' },
    { icon: '📸', label: 'IG Caption', prompt: 'Write an Instagram caption for ' },
    { icon: '💡', label: 'Brainstorm', prompt: 'Give me 5 ideas for ' },
    { icon: '📝', label: 'Essay help', prompt: 'Help me write a paragraph about ' },
    { icon: '🐛', label: 'Debug code', prompt: 'Help me fix this code: ' },
    { icon: '📊', label: 'Explain', prompt: 'Explain in simple terms: ' },
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const handleSend = async () => {
    if (!input.trim() || generating) return;

    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setGenerating(true);

    try {
      // Build conversation context
      const context = messages
        .slice(-6)
        .map((m) => `${m.role === 'user' ? 'User' : 'AI'}: ${m.text}`)
        .join('\n');

      const result = await onGenerate('mini_chat', {
        conversationContext: context,
        newMessage: userMsg,
      });

      if (result && result.length > 0) {
        setMessages((prev) => [...prev, { role: 'ai', text: result[0].text }]);
      } else {
        setMessages((prev) => [...prev, { role: 'ai', text: 'Sorry, I couldn\'t generate a response. Please try again.' }]);
      }
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'ai', text: '❌ Error: ' + (err.message || 'Something went wrong') }]);
    } finally {
      setGenerating(false);
    }
  };

  const handleQuickPrompt = (prompt) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  const handleInsert = (text) => {
    onInsertText(text);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="mini-chat-overlay" onClick={onClose} />
      <div className="mini-chat">
        {/* Header */}
        <div className="mini-chat__header">
          <div className="mini-chat__title">
            <span className="mini-chat__logo">🤖</span>
            <span>Huggle AI Chat</span>
          </div>
          <div className="mini-chat__actions">
            <button
              className="mini-chat__clear"
              onClick={() => setMessages([{ role: 'ai', text: '👋 Chat cleared! How can I help?' }])}
            >
              🗑️
            </button>
            <button className="mini-chat__close" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Quick Prompts */}
        {messages.length <= 1 && (
          <div className="mini-chat__prompts">
            {QUICK_PROMPTS.map((p, i) => (
              <button
                key={i}
                className="mini-chat__prompt-chip"
                onClick={() => handleQuickPrompt(p.prompt)}
              >
                <span>{p.icon}</span>
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Messages */}
        <div className="mini-chat__messages">
          {messages.map((msg, i) => (
            <div key={i} className={`mini-chat__msg mini-chat__msg--${msg.role}`}>
              {msg.role === 'ai' && <span className="mini-chat__msg-avatar">🤖</span>}
              <div className={`mini-chat__msg-bubble mini-chat__msg-bubble--${msg.role}`}>
                <p>{msg.text}</p>
                {msg.role === 'ai' && i > 0 && (
                  <div className="mini-chat__msg-actions">
                    <button onClick={() => handleInsert(msg.text)}>📝 Use</button>
                    <button onClick={() => navigator.clipboard.writeText(msg.text).catch(() => {})}>
                      📋 Copy
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {generating && (
            <div className="mini-chat__msg mini-chat__msg--ai">
              <span className="mini-chat__msg-avatar">🤖</span>
              <div className="mini-chat__msg-bubble mini-chat__msg-bubble--ai mini-chat__typing">
                <span className="mini-chat__dot" />
                <span className="mini-chat__dot" />
                <span className="mini-chat__dot" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="mini-chat__input-bar">
          <input
            ref={inputRef}
            type="text"
            className="mini-chat__input"
            placeholder="Ask AI anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
            disabled={generating}
          />
          <button
            className="mini-chat__send"
            onClick={handleSend}
            disabled={!input.trim() || generating}
          >
            {generating ? '⏳' : '🚀'}
          </button>
        </div>

        {/* Credit cost notice */}
        <div className="mini-chat__cost">
          2 ⚡ per message • {credits?.current_balance ?? 0} credits remaining
        </div>
      </div>
    </>
  );
}
