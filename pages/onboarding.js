import { useState } from 'react';
import { useRouter } from 'next/router';
import { signInWithMagicLink, signInWithGoogle } from '../lib/auth';

const SLIDES = [
  {
    id: 0,
    type: 'hero',
  },
  {
    id: 1,
    type: 'features',
    cards: [
      { icon: '🧠', text: 'Understand what people really mean' },
      { icon: '💬', text: 'Know exactly what to say next' },
      { icon: '🔮', text: 'Predict what happens next' },
    ],
  },
  {
    id: 2,
    type: 'auth',
  },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleMagicLink = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    setError('');
    const { error: err } = await signInWithMagicLink(email);
    if (err) {
      setError(err.message);
    } else {
      setSent(true);
    }
    setSending(false);
  };

  const handleGoogleSignIn = async () => {
    const { error: err } = await signInWithGoogle();
    if (err) setError(err.message);
  };

  const skipToAuth = () => setStep(2);
  const nextSlide = () => setStep((prev) => Math.min(prev + 1, 2));

  return (
    <div className="onboarding">
      <button className="onboarding__skip" onClick={skipToAuth}>
        Skip
      </button>

      {/* Slide 0: Hero */}
      {step === 0 && (
        <div className="fade-in" key="hero">
          <div style={{ fontSize: '3.5rem', marginBottom: '16px' }}>💬</div>
          <h1 className="onboarding__logo">Huggle</h1>
          <p className="onboarding__tagline">
            Your AI-powered communication copilot. Say the right thing, every time.
          </p>
          <div style={{ marginTop: '48px' }}>
            <div className="onboarding__dots">
              <div className="onboarding__dot onboarding__dot--active"></div>
              <div className="onboarding__dot"></div>
              <div className="onboarding__dot"></div>
            </div>
            <button className="btn btn--primary btn--large btn--full" onClick={nextSlide}>
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Slide 1: Value Props */}
      {step === 1 && (
        <div className="fade-in" key="features">
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>
            Supercharge Your Conversations
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
            AI that understands context, tone, and psychology
          </p>
          <div className="onboarding__cards">
            {SLIDES[1].cards.map((card, i) => (
              <div className="onboarding__card" key={i}>
                <span className="onboarding__card-icon">{card.icon}</span>
                <span className="onboarding__card-text">{card.text}</span>
              </div>
            ))}
          </div>
          <div className="onboarding__dots">
            <div className="onboarding__dot"></div>
            <div className="onboarding__dot onboarding__dot--active"></div>
            <div className="onboarding__dot"></div>
          </div>
          <button className="btn btn--primary btn--large btn--full" onClick={nextSlide}>
            Get Started →
          </button>
        </div>
      )}

      {/* Slide 2: Auth */}
      {step === 2 && (
        <div className="fade-in" key="auth">
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>
            {sent ? '📧 Check Your Email' : 'Welcome to Huggle'}
          </h2>
          
          {sent ? (
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, maxWidth: '280px', margin: '0 auto' }}>
                We sent a magic link to <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>. 
                Click it to sign in instantly.
              </p>
              <button 
                className="btn btn--secondary btn--large btn--full" 
                style={{ marginTop: '24px' }}
                onClick={() => { setSent(false); setEmail(''); }}
              >
                Use different email
              </button>
            </div>
          ) : (
            <div className="onboarding__actions">
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                Start with 20 free AI credits ⚡
              </p>

              <form onSubmit={handleMagicLink}>
                <input
                  type="email"
                  className="auth-input"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ marginBottom: '12px' }}
                />
                <button 
                  type="submit" 
                  className="btn btn--primary btn--large btn--full"
                  disabled={sending}
                >
                  {sending ? 'Sending...' : '✉️ Send Magic Link'}
                </button>
              </form>

              <div className="auth-divider">or</div>

              <button 
                className="btn btn--large btn--full google-btn"
                onClick={handleGoogleSignIn}
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </button>

              {error && (
                <p style={{ color: 'var(--danger)', fontSize: '0.82rem', marginTop: '8px' }}>{error}</p>
              )}

              <div className="onboarding__dots" style={{ marginTop: '24px', justifyContent: 'center' }}>
                <div className="onboarding__dot"></div>
                <div className="onboarding__dot"></div>
                <div className="onboarding__dot onboarding__dot--active"></div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
