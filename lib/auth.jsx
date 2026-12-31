'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react';
import { getSupabase } from './supabase/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);

  const loadProfile = useCallback(async (userId) => {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) {
      console.warn('Profile fetch failed', error.message);
      return null;
    }
    setProfile(data);
    return data;
  }, []);

  useEffect(() => {
    const supabase = getSupabase();
    setConfigured(Boolean(supabase));
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!active) return;
      setSession(initialSession);
      setUser(initialSession?.user || null);
      if (initialSession?.user) {
        loadProfile(initialSession.user.id).finally(() => {
          if (active) setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user || null);
      if (nextSession?.user) {
        loadProfile(nextSession.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(async (email, password) => {
    const supabase = getSupabase();
    if (!supabase) return { ok: false, error: 'Supabase is not configured. Add your project URL and anon key to .env.local.' };
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const signUp = useCallback(async (email, password, fullName) => {
    const supabase = getSupabase();
    if (!supabase) return { ok: false, error: 'Supabase is not configured. Add your project URL and anon key to .env.local.' };
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName?.trim() || email.split('@')[0] },
        emailRedirectTo: `${window.location.origin}/auth/confirm`
      }
    });
    if (error) return { ok: false, error: error.message };
    if (data.session) {
      setSession(data.session);
      setUser(data.session.user);
      await loadProfile(data.session.user.id);
      return { ok: true };
    }
    return { ok: true, needsConfirmation: true };
  }, [loadProfile]);

  const signInWithGoogle = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/confirm?next=/dashboard`,
        queryParams: { access_type: 'offline', prompt: 'select_account' }
      }
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const supabase = getSupabase();
    if (!supabase || !user) return { ok: false, error: 'You must be signed in.' };
    const safe = { ...updates };
    delete safe.role;
    delete safe.id;
    Object.keys(safe).forEach((key) => {
      if (safe[key] === undefined) delete safe[key];
    });
    const { data, error } = await supabase
      .from('profiles')
      .update(safe)
      .eq('id', user.id)
      .select()
      .single();
    if (error) return { ok: false, error: error.message };
    setProfile(data);
    return { ok: true, data };
  }, [user]);

  const adminEmail = String(profile?.email || user?.email || '').trim().toLowerCase();
  const isAdmin =
    profile?.role === 'admin' ||
    adminEmail === 'ceo@zealer.co.in' ||
    (typeof process !== 'undefined' &&
      process.env.NEXT_PUBLIC_ADMIN_EMAIL &&
      adminEmail === process.env.NEXT_PUBLIC_ADMIN_EMAIL.trim().toLowerCase());

  const value = {
    session,
    user,
    profile,
    loading,
    configured,
    isAdmin,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    updateProfile,
    refreshProfile: () => (user ? loadProfile(user.id) : null)
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}