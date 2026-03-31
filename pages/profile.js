import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth, useCredits } from './_app';
import { getUsageStats } from '../lib/profile';
import { signOut } from '../lib/auth';
import { useRouter } from 'next/router';

const ALL_BADGES = [
  { name: 'Roast Master', icon: '🔥', requirement: 'Use Roast 10x' },
  { name: 'Social Analyst', icon: '🔍', requirement: 'Run 5 analyses' },
  { name: 'Reply Pro', icon: '⚡', requirement: '25 smart replies' },
  { name: 'Tone Master', icon: '🎭', requirement: '15 tone transforms' },
  { name: 'Mind Reader', icon: '🧠', requirement: '10 intent detects' },
  { name: 'Power User', icon: '💎', requirement: '100+ generations' },
];

export default function Profile() {
  const { user, profile } = useAuth();
  const { credits } = useCredits();
  const [stats, setStats] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (user) {
      getUsageStats(user.id).then(({ stats: s }) => setStats(s));
    }
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/onboarding');
  };

  const getInitial = () => {
    if (profile?.display_name) return profile.display_name[0].toUpperCase();
    return user?.email?.[0]?.toUpperCase() || '?';
  };

  const earnedBadgeNames = stats?.badges?.map((b) => b.name) || [];

  return (
    <Layout activeTab="profile">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-avatar">{getInitial()}</div>
        <div className="profile-name">{profile?.display_name || 'User'}</div>
        <div className="profile-email">{user?.email || ''}</div>

        <div className="profile-stats">
          <div className="profile-stat">
            <div className="profile-stat__value">{stats?.totalGenerations || 0}</div>
            <div className="profile-stat__label">Generations</div>
          </div>
          <div className="profile-stat">
            <div className="profile-stat__value">{profile?.streak_days || 0}</div>
            <div className="profile-stat__label">Day Streak</div>
          </div>
          <div className="profile-stat">
            <div className="profile-stat__value">{earnedBadgeNames.length}</div>
            <div className="profile-stat__label">Badges</div>
          </div>
        </div>
      </div>

      {/* Credits Section */}
      <div className="section-heading">⚡ Credits</div>
      <div className="card" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', fontWeight: 900 }}>
              {credits?.current_balance ?? 0}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>credits remaining</div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
            <div>Earned: {credits?.total_earned ?? 0}</div>
            <div>Spent: {credits?.total_spent ?? 0}</div>
          </div>
        </div>
        <button className="btn btn--primary btn--full">
          📺 Watch Ad — Get 10 Credits
        </button>
      </div>

      {/* Go Pro */}
      <div className="pro-card" style={{ marginBottom: '24px' }}>
        <div className="pro-card__title">⭐ Go Pro</div>
        <div className="pro-card__price">
          <strong>$9.99</strong>/month or <strong>$69.99</strong>/year
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.5 }}>
          ✓ Unlimited credits &nbsp; ✓ No ads &nbsp; ✓ Deep Analysis mode &nbsp; ✓ Full Personality set
        </p>
        <button className="btn btn--secondary btn--full">Upgrade to Pro</button>
      </div>

      {/* Badges */}
      <div className="section-heading">🏆 Badges</div>
      <div className="badges-grid" style={{ marginBottom: '24px' }}>
        {ALL_BADGES.map((badge) => {
          const earned = earnedBadgeNames.includes(badge.name);
          return (
            <div key={badge.name} className={`badge ${earned ? 'badge--earned' : ''}`}>
              <span>{badge.icon}</span>
              <span>{badge.name}</span>
            </div>
          );
        })}
      </div>

      {/* Settings */}
      <div className="section-heading">⚙️ Settings</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
        <button className="feature-card" style={{ cursor: 'pointer' }}>
          <span className="feature-card__icon">🔔</span>
          <div className="feature-card__info">
            <div className="feature-card__name">Notifications</div>
            <div className="feature-card__desc">Manage push notifications</div>
          </div>
          <span className="feature-card__arrow">→</span>
        </button>
        <button className="feature-card" style={{ cursor: 'pointer' }}>
          <span className="feature-card__icon">🌐</span>
          <div className="feature-card__info">
            <div className="feature-card__name">Language</div>
            <div className="feature-card__desc">English</div>
          </div>
          <span className="feature-card__arrow">→</span>
        </button>
        <button className="feature-card" style={{ cursor: 'pointer' }}>
          <span className="feature-card__icon">🛡️</span>
          <div className="feature-card__info">
            <div className="feature-card__name">Privacy Policy</div>
            <div className="feature-card__desc">Your data is safe with us</div>
          </div>
          <span className="feature-card__arrow">→</span>
        </button>
      </div>

      {/* Sign Out & Delete */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '24px' }}>
        <button className="btn btn--secondary btn--full" onClick={handleSignOut}>
          Sign Out
        </button>
        <button className="btn btn--danger btn--full" style={{ fontSize: '0.82rem' }}>
          🗑️ Delete Account & Data
        </button>
      </div>
    </Layout>
  );
}
