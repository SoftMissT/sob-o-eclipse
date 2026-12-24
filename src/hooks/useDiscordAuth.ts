import { useCallback, useEffect, useState } from 'react';
import {
    fetchCurrentProfile,
    isSupabaseConfigured,
    signInWithDiscord,
    signOutDiscord,
    supabase,
    type AuthProfile,
} from '../lib/supabaseClient';
export function useDiscordAuth() {
    const [profile, setProfile] = useState<AuthProfile | null>(null);
    const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
    const [authError, setAuthError] = useState<string | null>(null);
    const loadProfileForUser = useCallback(async (userId: string | null) => {
        if (!userId) {
            setProfile(null);
            setLoading(false);
            return;
        }
        const fetched = await fetchCurrentProfile(userId);
        setProfile(fetched);
        setLoading(false);
    }, []);
    useEffect(() => {
        if (!supabase) {
            setLoading(false);
            return;
        }
        let active = true;
        void supabase.auth.getSession().then(({ data }) => {
            if (!active) return;
            void loadProfileForUser(data.session?.user?.id ?? null);
        });
        const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!active) return;
            void loadProfileForUser(session?.user?.id ?? null);
        });
        return () => {
            active = false;
            listener.subscription.unsubscribe();
        };
    }, [loadProfileForUser]);
    const loginWithDiscord = useCallback(async () => {
        setAuthError(null);
        const { error } = await signInWithDiscord();
        if (error) setAuthError(error);
    }, []);
    const logout = useCallback(async () => {
        setAuthError(null);
        await signOutDiscord();
        setProfile(null);
    }, []);
    return {
        profile,
        loading,
        authError,
        isSupabaseConfigured,
        loginWithDiscord,
        logout,
    };
}
