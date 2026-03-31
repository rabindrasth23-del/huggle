import { useState, useRef, useEffect } from 'react';

// ============================================
// MEME ENGINE — Built-in meme generator
// Text overlay on popular meme templates
// ============================================

const MEME_TEMPLATES = [
  { id: 'drake', name: 'Drake', lines: 2, labels: ['No...', 'Yes!'], layout: 'split-right',
    bg: 'linear-gradient(180deg, #fbbf24 0%, #fbbf24 50%, #22c55e 50%, #22c55e 100%)',
    icon: '🤨👉' },
  { id: 'distracted', name: 'Distracted BF', lines: 3, labels: ['Me', 'New thing', 'What I should do'], layout: 'three-col',
    bg: 'linear-gradient(135deg, #f472b6, #a78bfa, #60a5fa)',
    icon: '👀💃' },
  { id: 'change_mind', name: 'Change My Mind', lines: 1, labels: ['Your hot take'], layout: 'center-bottom',
    bg: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
    icon: '🪧☕' },
  { id: 'expanding_brain', name: 'Expanding Brain', lines: 4, labels: ['Basic', 'Smart', 'Galaxy Brain', 'Ascended'], layout: 'stack',
    bg: 'linear-gradient(180deg, #94a3b8, #60a5fa, #a78bfa, #f472b6)',
    icon: '🧠💫' },
  { id: 'this_is_fine', name: 'This Is Fine', lines: 1, labels: ['The situation'], layout: 'center',
    bg: 'linear-gradient(135deg, #f97316, #ef4444)',
    icon: '🔥🐕' },
  { id: 'stonks', name: 'Stonks', lines: 1, labels: ['What happened'], layout: 'bottom',
    bg: 'linear-gradient(135deg, #22c55e, #059669)',
    icon: '📈🤵' },
  { id: 'not_stonks', name: 'Not Stonks', lines: 1, labels: ['What went wrong'], layout: 'bottom',
    bg: 'linear-gradient(135deg, #ef4444, #dc2626)',
    icon: '📉😰' },
  { id: 'always_has_been', name: 'Always Has Been', lines: 2, labels: ['Wait, it\'s all...', 'Always has been 🔫'], layout: 'split-right',
    bg: 'linear-gradient(135deg, #1e3a5f, #0f172a)',
    icon: '🧑‍🚀🔫' },
  { id: 'uno_reverse', name: 'UNO Reverse', lines: 1, labels: ['The comeback'], layout: 'center',
    bg: 'linear-gradient(135deg, #ef4444, #fbbf24, #22c55e, #3b82f6)',
    icon: '🔄🃏' },
  { id: 'chad_yes', name: 'Chad Yes', lines: 2, labels: ['Cringe take', 'Based take'], layout: 'split-right',
    bg: 'linear-gradient(180deg, #fca5a5 0%, #fca5a5 50%, #86efac 50%, #86efac 100%)',
    icon: '🗿✅' },
  { id: 'trade_offer', name: 'Trade Offer', lines: 2, labels: ['I receive:', 'You receive:'], layout: 'split-center',
    bg: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    icon: '🤝📋' },
  { id: 'me_vs', name: 'Me vs The Guy', lines: 2, labels: ['Me', 'The other guy'], layout: 'split-right',
    bg: 'linear-gradient(90deg, #94a3b8 50%, #fbbf24 50%)',
    icon: '😐 vs 😎' },
];

export default function MemeEngine({ isOpen, onClose, onUseMeme, text, onGenerate, generating }) {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [lines, setLines] = useState([]);
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (selectedTemplate) {
      setLines(selectedTemplate.labels.map(() => ''));
    }
  }, [selectedTemplate]);

  const handleAISuggest = async () => {
    if (!selectedTemplate || !text?.trim()) return;
    setAiSuggesting(true);
    try {
      const result = await onGenerate('meme_text', {
        memeType: selectedTemplate.name,
        lineCount: selectedTemplate.lines,
        context: text,
      });
      if (result && result[0]?.text) {
        const suggested = result[0].text.split('\n').filter(Boolean);
        setLines((prev) => prev.map((_, i) => suggested[i] || prev[i]));
      }
    } catch {} finally {
      setAiSuggesting(false);
    }
  };

  const generateMemeImage = () => {
    if (!selectedTemplate || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const W = 500, H = selectedTemplate.lines > 2 ? 600 : 400;
    canvas.width = W;
    canvas.height = H;

    // Background
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#1e1e2e');
    grad.addColorStop(1, '#0f0f1a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Template icon
    ctx.font = '48px serif';
    ctx.textAlign = 'center';
    ctx.fillText(selectedTemplate.icon, W / 2, 60);

    // Template name
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.fillStyle = '#888';
    ctx.fillText(selectedTemplate.name.toUpperCase(), W / 2, 90);

    // Draw text lines
    const lineHeight = (H - 120) / Math.max(selectedTemplate.lines, 1);
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.fillStyle = '#fff';

    lines.forEach((line, i) => {
      if (!line) return;
      const y = 120 + lineHeight * i + lineHeight / 2;

      // Label
      ctx.font = '12px Inter, sans-serif';
      ctx.fillStyle = '#666';
      ctx.fillText(selectedTemplate.labels[i] || '', W / 2, y - 18);

      // Text
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.fillStyle = '#fff';
      wrapText(ctx, line, W / 2, y + 5, W - 60, 26);
    });

    // Watermark
    ctx.font = '10px Inter, sans-serif';
    ctx.fillStyle = '#444';
    ctx.fillText('Made with Huggle 🤖', W / 2, H - 10);

    // Export
    const dataUrl = canvas.toDataURL('image/png');
    return dataUrl;
  };

  const handleUseMeme = () => {
    const dataUrl = generateMemeImage();
    if (dataUrl) {
      // Copy meme text format as fallback
      const memeText = lines.filter(Boolean).map((l, i) =>
        `${selectedTemplate.labels[i] || ''}: ${l}`
      ).join('\n');
      onUseMeme(memeText, dataUrl);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="meme-overlay" onClick={onClose} />
      <div className="meme-panel">
        <div className="meme-panel__handle" />

        {!selectedTemplate ? (
          <>
            {/* Template Selector */}
            <div className="meme-panel__header">
              <h3 className="meme-panel__title">😂 Meme Generator</h3>
              <p className="meme-panel__subtitle">Pick a template, add your text</p>
            </div>
            <div className="meme-templates">
              {MEME_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  className="meme-template-card"
                  onClick={() => setSelectedTemplate(t)}
                  style={{ background: t.bg }}
                >
                  <span className="meme-template-card__icon">{t.icon}</span>
                  <span className="meme-template-card__name">{t.name}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Meme Editor */}
            <div className="meme-editor">
              <div className="meme-editor__header">
                <button className="meme-editor__back" onClick={() => setSelectedTemplate(null)}>← Back</button>
                <span className="meme-editor__name">{selectedTemplate.icon} {selectedTemplate.name}</span>
              </div>

              {/* Preview */}
              <div className="meme-preview" style={{ background: selectedTemplate.bg }}>
                <div className="meme-preview__icon">{selectedTemplate.icon}</div>
                {lines.map((line, i) => (
                  <div key={i} className="meme-preview__line">
                    <span className="meme-preview__label">{selectedTemplate.labels[i]}</span>
                    <span className="meme-preview__text">{line || '...'}</span>
                  </div>
                ))}
                <div className="meme-preview__watermark">Made with Huggle 🤖</div>
              </div>

              {/* Text Inputs */}
              <div className="meme-editor__inputs">
                {selectedTemplate.labels.map((label, i) => (
                  <div key={i} className="meme-editor__field">
                    <label>{label}</label>
                    <input
                      type="text"
                      value={lines[i] || ''}
                      onChange={(e) => {
                        const newLines = [...lines];
                        newLines[i] = e.target.value;
                        setLines(newLines);
                      }}
                      placeholder={`Enter ${label.toLowerCase()}...`}
                      maxLength={80}
                    />
                  </div>
                ))}
              </div>

              {/* AI Suggest */}
              {text?.trim() && (
                <button
                  className="btn btn--ghost btn--full"
                  onClick={handleAISuggest}
                  disabled={aiSuggesting || generating}
                  style={{ marginBottom: '8px' }}
                >
                  {aiSuggesting ? '⏳ AI thinking...' : '🤖 AI Suggest Text'}
                </button>
              )}

              {/* Use Button */}
              <button
                className="btn btn--primary btn--full"
                onClick={handleUseMeme}
                disabled={lines.every((l) => !l?.trim())}
              >
                📋 Copy Meme Text
              </button>
            </div>
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </>
        )}
      </div>
    </>
  );
}

// Helper: wrap text on canvas
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let testLine, metrics, testWidth;
  for (let n = 0; n < words.length; n++) {
    testLine = line + words[n] + ' ';
    metrics = ctx.measureText(testLine);
    testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, y);
      line = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, y);
}
