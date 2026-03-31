import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Download() {
  const router = useRouter();
  const [platform, setPlatform] = useState('unknown');
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  // Detect platform
  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) setPlatform('ios');
    else if (/android/.test(ua)) setPlatform('android');
    else if (/macintosh/.test(ua)) setPlatform('mac');
    else if (/windows/.test(ua)) setPlatform('windows');
    else setPlatform('other');

    // Check if already installed as PWA
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Capture install prompt for Chrome/Edge
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
    }
  };

  const FEATURES = [
    { icon: '⌨️', title: 'Full AI Keyboard', desc: 'Type with next-word prediction & autocorrect' },
    { icon: '✨', title: 'Smart Reply', desc: 'One-tap AI replies in 6 tone styles' },
    { icon: '🎞️', title: 'GIF Search', desc: 'GIPHY-powered GIFs with context suggestions' },
    { icon: '😂', title: 'Meme Generator', desc: '12 meme templates with AI text suggestions' },
    { icon: '𝐀𝐚', title: '50+ Font Styles', desc: 'Script, fraktur, leet, aesthetic & gaming' },
    { icon: '🌍', title: '3 Languages', desc: 'English, Nepali, Hindi with accent support' },
    { icon: '🤖', title: '25+ AI Features', desc: 'Rewrite, translate, roast, analyze & more' },
    { icon: '🎤', title: 'Voice Typing', desc: 'Speech-to-text with live waveform' },
    { icon: '🎭', title: '8 Personalities', desc: 'Student, CEO, Savage, Romantic & more' },
    { icon: '💬', title: 'Mini AI Chat', desc: 'ChatGPT-style assistant inside keyboard' },
    { icon: '🔒', title: 'Privacy Mode', desc: 'No keylogging, no data collection' },
    { icon: '📴', title: 'Works Offline', desc: 'Core typing features work without internet' },
  ];

  const STEPS_IOS = [
    { step: 1, text: 'Open Safari and navigate to this page', icon: '🌐' },
    { step: 2, text: 'Tap the Share button (square with arrow)', icon: '📤' },
    { step: 3, text: 'Scroll down and tap "Add to Home Screen"', icon: '➕' },
    { step: 4, text: 'Tap "Add" to confirm', icon: '✅' },
    { step: 5, text: 'Open Huggle from your home screen', icon: '🚀' },
  ];

  const STEPS_ANDROID = [
    { step: 1, text: 'Open Chrome and navigate to this page', icon: '🌐' },
    { step: 2, text: 'Tap the three-dot menu (⋮) at top right', icon: '⋮' },
    { step: 3, text: 'Tap "Install app" or "Add to Home Screen"', icon: '📲' },
    { step: 4, text: 'Confirm the installation', icon: '✅' },
    { step: 5, text: 'Open Huggle from your home screen', icon: '🚀' },
  ];

  const STEPS_DESKTOP = [
    { step: 1, text: 'Click the install icon (⊕) in the address bar', icon: '🌐' },
    { step: 2, text: 'Or click the menu → "Install Huggle..."', icon: '📲' },
    { step: 3, text: 'Click "Install" to confirm', icon: '✅' },
    { step: 4, text: 'Huggle opens as a standalone app', icon: '🚀' },
  ];

  const steps = platform === 'ios' ? STEPS_IOS :
                platform === 'android' ? STEPS_ANDROID : STEPS_DESKTOP;

  return (
    <div className="download-page">
      {/* Header */}
      <div className="download-header">
        <button className="download-back" onClick={() => router.push('/')}>←</button>
      </div>

      {/* Hero */}
      <div className="download-hero">
        <div className="download-hero__icon-ring">
          <div className="download-hero__icon">⌨️</div>
        </div>
        <h1 className="download-hero__title">Huggle Keyboard</h1>
        <p className="download-hero__tagline">
          AI-powered keyboard extension for iOS, Android & Desktop
        </p>

        {/* Platform Badge */}
        <div className="download-hero__platform">
          {platform === 'ios' && '🍎 iOS Detected'}
          {platform === 'android' && '🤖 Android Detected'}
          {platform === 'windows' && '🪟 Windows Detected'}
          {platform === 'mac' && '🍎 Mac Detected'}
          {platform === 'other' && '💻 Desktop Detected'}
        </div>

        {isInstalled ? (
          <div className="download-installed">
            <div className="download-installed__icon">✅</div>
            <p className="download-installed__text">Huggle is already installed!</p>
            <button className="btn btn--primary btn--large btn--full" onClick={() => router.push('/keyboard')}>
              ⌨️ Open Huggle Keyboard
            </button>
          </div>
        ) : (
          <>
            {installPrompt ? (
              <button className="btn btn--primary btn--large btn--full download-install-btn" onClick={handleInstall}>
                📲 Install Huggle Now
              </button>
            ) : (
              <button className="btn btn--primary btn--large btn--full download-install-btn" onClick={() => router.push('/keyboard')}>
                ⌨️ Try Huggle Keyboard
              </button>
            )}
          </>
        )}
      </div>

      {/* Features Grid */}
      <div className="download-section">
        <h2 className="download-section__title">Everything You Need</h2>
        <div className="download-features">
          {FEATURES.map((f, i) => (
            <div className="download-feature" key={i} style={{ animationDelay: `${i * 0.05}s` }}>
              <span className="download-feature__icon">{f.icon}</span>
              <div>
                <div className="download-feature__title">{f.title}</div>
                <div className="download-feature__desc">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Install Steps */}
      <div className="download-section">
        <h2 className="download-section__title">How to Install</h2>
        <p className="download-section__subtitle">
          Huggle works as a Progressive Web App — no app store needed!
        </p>
        <div className="download-steps">
          {steps.map((s) => (
            <div className="download-step" key={s.step}>
              <div className="download-step__num">{s.step}</div>
              <div className="download-step__text">{s.text}</div>
              <div className="download-step__icon">{s.icon}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Compatibility Section */}
      <div className="download-section">
        <h2 className="download-section__title">Compatibility</h2>
        <div className="download-compat">
          {[
            { icon: '🍎', name: 'iOS Safari', status: '✅ Full Support' },
            { icon: '🤖', name: 'Android Chrome', status: '✅ Full Support' },
            { icon: '🪟', name: 'Windows Chrome/Edge', status: '✅ Full Support' },
            { icon: '🍎', name: 'macOS Safari/Chrome', status: '✅ Full Support' },
            { icon: '🦊', name: 'Firefox', status: '✅ Supported' },
            { icon: '🌐', name: 'Other Browsers', status: '⚡ Web Version' },
          ].map((c, i) => (
            <div className="download-compat__item" key={i}>
              <span className="download-compat__icon">{c.icon}</span>
              <span className="download-compat__name">{c.name}</span>
              <span className="download-compat__status">{c.status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div className="download-section">
        <h2 className="download-section__title">How It Works</h2>
        <div className="download-how">
          <div className="download-how__card">
            <div className="download-how__num">1</div>
            <div className="download-how__title">Type or Paste</div>
            <p className="download-how__desc">Enter any message in the Huggle Keyboard</p>
          </div>
          <div className="download-how__card">
            <div className="download-how__num">2</div>
            <div className="download-how__title">Choose AI Feature</div>
            <p className="download-how__desc">Smart Reply, Roast, Tone Fix, or 12+ more</p>
          </div>
          <div className="download-how__card">
            <div className="download-how__num">3</div>
            <div className="download-how__title">Copy & Share</div>
            <p className="download-how__desc">Use the AI-generated text anywhere: WhatsApp, Instagram, etc.</p>
          </div>
        </div>
      </div>

      {/* Credits System */}
      <div className="download-section">
        <h2 className="download-section__title">Free Credits System</h2>
        <div className="download-credits-info">
          <div className="download-credits-card">
            <div className="download-credits-card__icon">🎁</div>
            <div className="download-credits-card__title">Start Free</div>
            <p className="download-credits-card__desc">
              Get 25 free credits when you sign up. Each AI feature uses 1-3 credits.
            </p>
          </div>
          <div className="download-credits-card">
            <div className="download-credits-card__icon">📺</div>
            <div className="download-credits-card__title">Watch Ads</div>
            <p className="download-credits-card__desc">
              Out of credits? Watch a 30-second ad to earn 10 more credits instantly.
            </p>
          </div>
          <div className="download-credits-card download-credits-card--pro">
            <div className="download-credits-card__icon">⭐</div>
            <div className="download-credits-card__title">Go Pro</div>
            <p className="download-credits-card__desc">
              Unlimited credits, no ads, priority AI — $9.99/month or $69.99/year
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="download-cta">
        <h2 className="download-cta__title">Start Chatting Smarter</h2>
        <p className="download-cta__desc">Join millions who communicate better with AI</p>
        <button className="btn btn--primary btn--large btn--full" onClick={() => router.push('/keyboard')}>
          ⌨️ Open Huggle Keyboard
        </button>
      </div>

      {/* Footer */}
      <div className="download-footer">
        <div className="download-footer__logo">Huggle</div>
        <p>AI Communication Copilot</p>
        <p style={{ fontSize: '0.7rem', marginTop: '8px' }}>v1.0 • Made with ❤️</p>
      </div>
    </div>
  );
}
