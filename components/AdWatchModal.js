import { useState, useEffect, useRef } from 'react';
import { useAuth, useCredits } from '../pages/_app';
import { awardAdCredits } from '../lib/credits';

/**
 * AdWatchModal — Watch a 30-second simulated ad to earn 10 credits
 * In production, replace the countdown with a real ad SDK (AdMob, Unity Ads, etc.)
 */
export default function AdWatchModal({ isOpen, onClose, onCreditsAwarded }) {
  const [phase, setPhase] = useState('ready'); // ready | watching | rewarded | error
  const [countdown, setCountdown] = useState(30);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const { user } = useAuth();
  const { credits, setCredits } = useCredits();

  useEffect(() => {
    if (phase === 'watching' && countdown > 0) {
      timerRef.current = setTimeout(() => {
        setCountdown((c) => c - 1);
        setProgress(((30 - countdown + 1) / 30) * 100);
      }, 1000);
      return () => clearTimeout(timerRef.current);
    }

    if (phase === 'watching' && countdown === 0) {
      handleReward();
    }
  }, [phase, countdown]);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setPhase('ready');
      setCountdown(30);
      setProgress(0);
    }
  }, [isOpen]);

  const startWatching = () => {
    setPhase('watching');
    setCountdown(30);
    setProgress(0);
  };

  const handleReward = async () => {
    setPhase('rewarded');
    const adWatchId = `ad_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    if (user) {
      const { success } = await awardAdCredits(user.id, adWatchId, 10);
      if (success) {
        // Update local credits
        if (credits) {
          setCredits({
            ...credits,
            current_balance: (credits.current_balance || 0) + 10,
            total_earned: (credits.total_earned || 0) + 10,
          });
        }
        onCreditsAwarded?.(10);
      }
    } else {
      // Guest mode — just award locally
      onCreditsAwarded?.(10);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="ad-modal-overlay fade-in" onClick={(e) => {
      if (phase !== 'watching') onClose();
    }}>
      <div className="ad-modal scale-in" onClick={(e) => e.stopPropagation()}>
        {/* Phase: Ready */}
        {phase === 'ready' && (
          <>
            <div className="ad-modal__icon">📺</div>
            <h3 className="ad-modal__title">Watch a Short Ad</h3>
            <p className="ad-modal__desc">
              Watch a 30-second ad to earn <strong>10 free credits</strong>
            </p>
            <div className="ad-modal__reward-preview">
              <span className="ad-modal__reward-badge">⚡ +10 Credits</span>
            </div>
            <button className="btn btn--primary btn--large btn--full" onClick={startWatching}>
              ▶️ Start Watching
            </button>
            <button className="btn btn--ghost" onClick={onClose} style={{ marginTop: '12px' }}>
              Maybe Later
            </button>
          </>
        )}

        {/* Phase: Watching */}
        {phase === 'watching' && (
          <>
            <div className="ad-modal__video-placeholder">
              <div className="ad-modal__video-content">
                <div className="ad-modal__brand">HUGGLE PRO</div>
                <div className="ad-modal__promo-text">
                  Unlock unlimited AI responses, deep analysis, and zero ads
                </div>
                <div className="ad-modal__promo-features">
                  <span>✓ Unlimited credits</span>
                  <span>✓ No ads ever</span>
                  <span>✓ Priority AI</span>
                  <span>✓ Deep Analysis</span>
                </div>
                <div className="ad-modal__price-tag">$9.99/mo</div>
              </div>
            </div>
            <div className="ad-modal__progress-bar">
              <div className="ad-modal__progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="ad-modal__timer">
              <span className="ad-modal__timer-icon">⏱️</span>
              <span>{countdown}s remaining</span>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', marginTop: '8px' }}>
              Please wait for the ad to finish to earn your credits
            </p>
          </>
        )}

        {/* Phase: Rewarded */}
        {phase === 'rewarded' && (
          <>
            <div className="ad-modal__icon" style={{ fontSize: '3.5rem' }}>🎉</div>
            <h3 className="ad-modal__title" style={{ color: 'var(--success)' }}>
              +10 Credits Earned!
            </h3>
            <p className="ad-modal__desc">
              Your credits have been added. Keep creating amazing conversations!
            </p>
            <div className="ad-modal__reward-preview" style={{ background: 'rgba(34, 197, 94, 0.1)', borderColor: 'rgba(34, 197, 94, 0.3)' }}>
              <span className="ad-modal__reward-badge" style={{ color: 'var(--success)' }}>
                ⚡ {(credits?.current_balance || 0)} credits available
              </span>
            </div>
            <button className="btn btn--primary btn--large btn--full" onClick={onClose}>
              ✨ Continue Using Huggle
            </button>
          </>
        )}
      </div>
    </div>
  );
}
