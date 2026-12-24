-- Sob o Eclipse: Perfis Discord + Fichas de Jogadores (1 jogador pode ter N fichas)
-- Quem cria e atribui fichas é o Mestre (role = 'gm').
-- O jogador autenticado via Discord OAuth lê suas fichas e edita Formas, Inventário e Diário.

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    discord_id text unique,
    display_name text not null,
    avatar_url text,
    player_level integer not null default 1 check (player_level >= 1),
    role text not null default 'player' check (role in ('player', 'gm')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.player_sheets (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references public.profiles(id) on delete cascade,
    faction_track text not null default 'hunter' check (faction_track in ('hunter', 'oni')),
    name text not null,
    level integer not null default 1 check (level between 1 and 20),
    badge text not null default '',
    kicker text not null default '',
    hanja text not null default '劍',
    quote text not null default '',
    portrait_url text not null default '',
    sheet_data jsonb not null default '{}'::jsonb,
    custom_techniques jsonb not null default '[]'::jsonb,
    inventory jsonb not null default '[]'::jsonb,
    diary_entries jsonb not null default '[]'::jsonb,
    checklist jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_player_sheets_owner on public.player_sheets(owner_id);

alter table public.profiles enable row level security;
alter table public.player_sheets enable row level security;

create or replace function public.is_gm()
returns boolean
language sql
stable
security definer
as $$
    select exists (
        select 1 from public.profiles
        where id = auth.uid() and role = 'gm'
    );
$$;

-- Perfis: usuário lê o próprio; GM lê e atualiza todos (ex.: Nível do Jogador).
create policy "profiles_select_self_or_gm"
    on public.profiles for select
    using (id = auth.uid() or public.is_gm());

create policy "profiles_update_gm"
    on public.profiles for update
    using (public.is_gm());

-- Fichas: jogador lê suas próprias fichas; GM cria, edita e apaga todas.
create policy "sheets_select_owner_or_gm"
    on public.player_sheets for select
    using (owner_id = auth.uid() or public.is_gm());

create policy "sheets_insert_gm_only"
    on public.player_sheets for insert
    with check (public.is_gm());

create policy "sheets_delete_gm_only"
    on public.player_sheets for delete
    using (public.is_gm());

create policy "sheets_update_owner_or_gm"
    on public.player_sheets for update
    using (owner_id = auth.uid() or public.is_gm())
    with check (owner_id = auth.uid() or public.is_gm());
