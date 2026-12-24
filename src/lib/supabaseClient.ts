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

/**
 * LGPD Art. 18, II e V: exporta em JSON todos os dados pessoais do próprio titular.
 */
export async function exportOwnPersonalData(profile: AuthProfile): Promise<{
    payload: Record<string, unknown> | null;
    error: string | null;
}> {
    if (!supabase) return { payload: null, error: 'Supabase não configurado.' };
    const { data: sheets, error } = await supabase
        .from('player_sheets')
        .select(
            'id, faction_track, name, level, badge, kicker, hanja, quote, portrait_url, sheet_data, custom_techniques, inventory, diary_entries, checklist, created_at, updated_at'
        )
        .eq('owner_id', profile.id);

    if (error) return { payload: null, error: error.message };

    return {
        payload: {
            exported_at: new Date().toISOString(),
            legal_basis_notice:
                'Exportação de dados pessoais solicitada pelo titular (LGPD Art. 18, II e V).',
            profile,
            sheets: sheets ?? [],
        },
        error: null,
    };
}

/**
 * LGPD Art. 18, VI: elimina a conta e fichas vinculadas via RPC segura no Postgres + limpa storage local.
 */
export async function deleteOwnAccount(): Promise<{ error: string | null }> {
    if (!supabase) return { error: 'Supabase não configurado.' };
    const { error } = await supabase.rpc('delete_my_account');
    if (error) return { error: error.message };

    if (typeof window !== 'undefined' && window.localStorage) {
        const keysToRemove: string[] = [];
        for (let i = 0; i < window.localStorage.length; i += 1) {
            const key = window.localStorage.key(i);
            if (key && key.startsWith('soe_')) keysToRemove.push(key);
        }
        for (const key of keysToRemove) {
            window.localStorage.removeItem(key);
        }
    }

    await supabase.auth.signOut();
    return { error: null };
}
