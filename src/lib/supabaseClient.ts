import { createClient, type SupabaseClient } from '@supabase/supabase-js';
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabaseKey = (
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ??
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)
)?.trim();
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
export const supabase: SupabaseClient | null =
    supabaseUrl && supabaseKey
        ? createClient(supabaseUrl, supabaseKey, {
              auth: {
                  persistSession: true,
                  autoRefreshToken: true,
                  detectSessionInUrl: true,
              },
          })
        : null;
export interface AuthProfile {
    id: string;
    account_code: string;
    discord_id: string | null;
    discord_handle: string;
    display_name: string;
    avatar_url: string | null;
    player_level: number;
    role: 'player' | 'gm';
}
export async function signInWithDiscord(): Promise<{
    error: string | null;
}> {
    if (!supabase) {
        return {
            error: 'Supabase não configurado neste ambiente.',
        };
    }
    const redirectTo =
        typeof window !== 'undefined'
            ? `${window.location.origin}${window.location.pathname}`
            : undefined;
    const { error } = await supabase.auth.signInWithOAuth({
        provider: 'discord',
        options: {
            redirectTo,
        },
    });
    return {
        error: error ? error.message : null,
    };
}
export async function signOutDiscord(): Promise<void> {
    if (!supabase) return;
    await supabase.auth.signOut();
}
export async function fetchCurrentProfile(userId: string): Promise<AuthProfile | null> {
    if (!supabase) return null;
    const { data, error } = await supabase
        .from('profiles')
        .select(
            'id, account_code, discord_id, discord_handle, display_name, avatar_url, player_level, role'
        )
        .eq('id', userId)
        .maybeSingle();
    if (error || !data) return null;
    return data as AuthProfile;
}
