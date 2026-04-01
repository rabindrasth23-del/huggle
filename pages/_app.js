import '../styles/globals.css';
import '../styles/keyboard-premium.css';
import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useRouter } from 'next/router';

// ── Auth Context ──
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// ── Credit Context ──
const CreditContext = createContext(null);
export const useCredits = () => useContext(CreditContext);

// ═══════════════════════════════════════════════════════════════
// GLOBAL DOWNLOAD FAB — Shows on EVERY page
// ═══════════════════════════════════════════════════════════════
function DownloadFAB() {
  const router = useRouter();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);
  const [platform, setPlatform] = useState('desktop');

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) setPlatform('ios');
    else if (/android/.test(ua)) setPlatform('android');
    else setPlatform('desktop');

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);

    const installed = () => {
      setIsInstalled(true);
      setJustInstalled(true);
      setTimeout(() => setJustInstalled(false), 4000);
    };
    window.addEventListener('appinstalled', installed);

    // Auto-show tooltip on first visit
    const hasSeenTooltip = sessionStorage.getItem('huggle_dl_tooltip');
    if (!hasSeenTooltip) {
      setTimeout(() => {
        setShowTooltip(true);
        sessionStorage.setItem('huggle_dl_tooltip', '1');
        setTimeout(() => setShowTooltip(false), 5000);
      }, 2000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);

  const handleInstall = useCallback(async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setJustInstalled(true);
        setTimeout(() => setJustInstalled(false), 4000);
      }
    } else if (platform === 'ios') {
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 6000);
    } else {
      router.push('/download');
    }
  }, [installPrompt, platform, router]);

  // Hide if already installed (but show success animation briefly)
  if (isInstalled && !justInstalled) return null;

  const iosTooltipText = 'Tap Share ↗ then "Add to Home Screen"';

  return (
    <>
      <button
        className={`download-fab ${justInstalled ? 'download-fab--success' : ''}`}
        onClick={handleInstall}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        aria-label="Install Huggle Keyboard"
        id="download-fab"
      >
        {justInstalled ? (
          <svg className="download-fab__icon download-fab__icon--check" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : (
          <svg className="download-fab__icon" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        )}
        <span className="download-fab__pulse" />
      </button>

      {showTooltip && !justInstalled && (
        <div className="download-fab__tooltip">
          {platform === 'ios' && !installPrompt
            ? iosTooltipText
            : 'Install Huggle — 1 tap!'
          }
        </div>
      )}

      {justInstalled && (
        <div className="download-fab__toast">
          ✅ Huggle installed! Find it on your home screen.
        </div>
      )}
    </>
  );
}

export default function App({ Component, pageProps }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [credits, setCredits] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Check auth on mount
  useEffect(() => {
    const getUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          try {
            await fetchProfile(session.user.id);
          } catch (e) {
            console.warn('Profile fetch failed:', e);
          }
        }
      } catch (e) {
        console.warn('Auth session check failed:', e);
      }
      setLoading(false);
    };
    getUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
          setCredits(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Fetch profile + credits
  const fetchProfile = async (userId) => {
    const { data } = await supabase.rpc('get_user_profile', { p_user_id: userId });
    if (data) {
      setProfile(data.user);
      setCredits(data.credits);
    }
  };

  // Subscribe to realtime credit updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`credits:${user.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'credits',
        filter: `user_id=eq.${user.id}`,
      }, (payload) => {
        setCredits({
          current_balance: payload.new.current_balance,
          total_earned: payload.new.total_earned,
          total_spent: payload.new.total_spent,
        });
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [user]);

  // Redirect to onboarding if not logged in
  const isAuthPage = router.pathname === '/onboarding';
  
  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#050510' 
      }}>
        <div className="top-nav__logo" style={{ fontSize: '2rem' }}>Huggle</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, fetchProfile }}>
      <CreditContext.Provider value={{ credits, setCredits }}>
        {!user && !isAuthPage ? (
          <OnboardingRedirect />
        ) : (
          <>
            <Component {...pageProps} />
            <DownloadFAB />
          </>
        )}
      </CreditContext.Provider>
    </AuthContext.Provider>
  );
}

function OnboardingRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.push('/onboarding');
  }, []);
  return null;
}
