import { useRouter } from 'next/router';
import { useAuth, useCredits } from '../pages/_app';
import { useState, useEffect } from 'react';

const NAV_ITEMS = [
  { key: 'home', label: 'Home', icon: '🏠', path: '/' },
  { key: 'keyboard', label: 'Keyboard', icon: '⌨️', path: '/keyboard' },
  { key: 'analyze', label: 'Analyze', icon: '🔍', path: '/analyze' },
  { key: 'tools', label: 'Tools', icon: '🧰', path: '/tools' },
  { key: 'profile', label: 'Profile', icon: '👤', path: '/profile' },
];

export default function Layout({ children, activeTab }) {
  const router = useRouter();
  const { profile } = useAuth();
  const { credits } = useCredits();
  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const getInitial = () => {
    if (profile?.display_name) return profile.display_name[0].toUpperCase();
    if (profile?.email) return profile.email[0].toUpperCase();
    return '?';
  };

  return (
    <div className={`app-container ${!isMobile ? 'app-container--desktop' : ''}`}>
      {/* Top Navigation */}
      <nav className="top-nav">
        <div className="top-nav__logo">Huggle</div>
        <div className="top-nav__center">
          {!isMobile && NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              className={`top-nav__link ${activeTab === item.key ? 'top-nav__link--active' : ''}`}
              onClick={() => router.push(item.path)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        <div className="top-nav__right">
          <button
            className={`credit-pill ${credits?.current_balance === 0 ? 'credit-pill--empty' : ''}`}
            onClick={() => router.push('/profile')}
          >
            <span className="credit-pill__icon">⚡</span>
            <span>{credits?.current_balance ?? '...'}</span>
          </button>
          <div className="top-nav__avatar" onClick={() => router.push('/profile')}>
            {getInitial()}
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main className="page-content">
        {children}
      </main>

      {/* Bottom Navigation (mobile only) */}
      {isMobile && (
        <nav className="bottom-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              className={`bottom-nav__item ${activeTab === item.key ? 'bottom-nav__item--active' : ''}`}
              onClick={() => router.push(item.path)}
            >
              <span className="bottom-nav__icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

