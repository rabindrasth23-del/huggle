import '../styles/globals.css';
import '../styles/keyboard-premium.css';
import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '../lib/supabase';
import { useRouter } from 'next/router';

// ── Auth Context ──
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// ── Credit Context ──
const CreditContext = createContext(null);
export const useCredits = () => useContext(CreditContext);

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
          <Component {...pageProps} />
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
