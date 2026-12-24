-- Sob o Eclipse: Perfis Discord + Código Alfanumérico Único + Fichas + Permissões do Mestre
-- Nenhum Discord ID pessoal deve ser gravado neste arquivo versionado.
-- Use docs/supabase-seed-private.sql (gitignored) ou o SQL Editor do Supabase para semear o GM Master e jogadores.

create extension if not exists pgcrypto;

-- 1. Registro permanente de códigos alfanuméricos já emitidos (nunca reutilizados, mesmo após exclusão)
create table if not exists public.account_code_registry (
    code text primary key,
    issued_at timestamptz not null default now()
);

-- 2. Allowlist interna de Mestres (sem policy pública: apenas funções security definer leem)
create table if not exists public.gm_registry (
    discord_id text primary key,
    is_master boolean not null default false,
    label text not null default '',
    created_at timestamptz not null default now()
);

-- 3. Gerador criptográfico de código alfanumérico único (SOE-XXXX-XXXX, alfabeto Crockford sem 0/O/1/I/L)
create or replace function public.generate_unique_account_code()
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
    alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    bytes bytea;
    part1 text;
    part2 text;
    candidate text;
    i integer;
begin
    loop
        bytes := gen_random_bytes(8);
        part1 := '';
        part2 := '';
        for i in 0..3 loop
            part1 := part1 || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
            part2 := part2 || substr(alphabet, (get_byte(bytes, i + 4) % 32) + 1, 1);
        end loop;
        candidate := 'SOE-' || part1 || '-' || part2;

        if not exists (
            select 1 from public.account_code_registry where code = candidate
        ) then
            insert into public.account_code_registry(code) values (candidate);
            return candidate;
        end if;
    end loop;
end;
$$;

-- 4. Perfis de usuários autenticados via Discord OAuth
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    account_code text not null unique,
    discord_id text unique,
    discord_handle text not null default '',
    display_name text not null,
    avatar_url text,
    player_level integer not null default 1 check (player_level >= 1),
    role text not null default 'player' check (role in ('player', 'gm')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 5. Fichas de personagens (1 jogador pode ter N fichas; GM pode pré-cadastrar por assigned_discord_id)
create table if not exists public.player_sheets (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid references public.profiles(id) on delete set null,
    assigned_discord_id text,
    assigned_discord_handle text not null default '',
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
    -- Travas de edição controladas exclusivamente pelo Mestre
    allow_player_edit_sheet boolean not null default false,
    allow_player_edit_techniques boolean not null default true,
    allow_player_edit_inventory boolean not null default true,
    allow_player_edit_diary boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_player_sheets_owner on public.player_sheets(owner_id);
create index if not exists idx_player_sheets_discord on public.player_sheets(assigned_discord_id);

-- 6. Helpers de autorização
create or replace function public.is_gm()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1 from public.profiles
        where id = auth.uid() and role = 'gm'
    );
$$;

-- 7. Trigger: atribui account_code único em novos perfis e impede alteração posterior
create or replace function public.profiles_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    if new.account_code is null or length(trim(new.account_code)) = 0 then
        new.account_code := public.generate_unique_account_code();
    end if;
    return new;
end;
$$;

create or replace function public.profiles_before_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    if new.account_code is distinct from old.account_code then
        raise exception 'account_code is immutable';
    end if;
    new.updated_at := now();
    return new;
end;
$$;

drop trigger if exists trg_profiles_before_insert on public.profiles;
create trigger trg_profiles_before_insert
    before insert on public.profiles
    for each row execute function public.profiles_before_insert();

drop trigger if exists trg_profiles_before_update on public.profiles;
create trigger trg_profiles_before_update
    before update on public.profiles
    for each row execute function public.profiles_before_update();

-- 8. Trigger: aplica travas de edição de ficha no servidor (impede bypass via DevTools)
create or replace function public.enforce_player_sheet_permissions()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    new.updated_at := now();

    -- Mestre pode alterar qualquer campo
    if public.is_gm() then
        return new;
    end if;

    -- Jogador comum nunca altera propriedade nem flags de permissão
    if new.owner_id is distinct from old.owner_id
       or new.assigned_discord_id is distinct from old.assigned_discord_id
       or new.assigned_discord_handle is distinct from old.assigned_discord_handle
       or new.allow_player_edit_sheet is distinct from old.allow_player_edit_sheet
       or new.allow_player_edit_techniques is distinct from old.allow_player_edit_techniques
       or new.allow_player_edit_inventory is distinct from old.allow_player_edit_inventory
       or new.allow_player_edit_diary is distinct from old.allow_player_edit_diary
    then
        raise exception 'Somente o Mestre pode alterar atribuicao ou travas de edicao';
    end if;

    if not old.allow_player_edit_sheet then
        if new.faction_track is distinct from old.faction_track
           or new.name is distinct from old.name
           or new.level is distinct from old.level
           or new.badge is distinct from old.badge
           or new.kicker is distinct from old.kicker
           or new.hanja is distinct from old.hanja
           or new.quote is distinct from old.quote
           or new.portrait_url is distinct from old.portrait_url
           or new.sheet_data is distinct from old.sheet_data
        then
            raise exception 'Edicao dos dados principais da ficha bloqueada pelo Mestre';
        end if;
    end if;

    if not old.allow_player_edit_techniques and new.custom_techniques is distinct from old.custom_techniques then
        raise exception 'Edicao de tecnicas bloqueada pelo Mestre';
    end if;

    if not old.allow_player_edit_inventory and new.inventory is distinct from old.inventory then
        raise exception 'Edicao de inventario bloqueada pelo Mestre';
    end if;

    if not old.allow_player_edit_diary
       and (new.diary_entries is distinct from old.diary_entries or new.checklist is distinct from old.checklist)
    then
        raise exception 'Edicao de diario bloqueada pelo Mestre';
    end if;

    return new;
end;
$$;

drop trigger if exists trg_enforce_player_sheet_permissions on public.player_sheets;
create trigger trg_enforce_player_sheet_permissions
    before update on public.player_sheets
    for each row execute function public.enforce_player_sheet_permissions();

-- 9. Trigger no Auth: cria profile com account_code único, promove GM se estiver em gm_registry e vincula fichas pré-cadastradas
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
    v_discord_id text;
    v_handle text;
    v_name text;
    v_avatar text;
    v_role text;
begin
    v_discord_id := coalesce(
        new.raw_user_meta_data->>'provider_id',
        new.raw_user_meta_data->>'sub'
    );
    v_handle := coalesce(
        new.raw_user_meta_data->>'preferred_username',
        new.raw_user_meta_data->>'user_name',
        ''
    );
    v_name := coalesce(
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'name',
        v_handle,
        'Jogador'
    );
    v_avatar := new.raw_user_meta_data->>'avatar_url';

    if exists (select 1 from public.gm_registry where discord_id = v_discord_id) then
        v_role := 'gm';
    else
        v_role := 'player';
    end if;

    insert into public.profiles (id, discord_id, discord_handle, display_name, avatar_url, role)
    values (new.id, v_discord_id, v_handle, v_name, v_avatar, v_role)
    on conflict (id) do update set
        discord_id = excluded.discord_id,
        discord_handle = excluded.discord_handle,
        display_name = excluded.display_name,
        avatar_url = excluded.avatar_url,
        role = case when exists (select 1 from public.gm_registry where discord_id = excluded.discord_id) then 'gm' else public.profiles.role end,
        updated_at = now();

    if v_discord_id is not null then
        update public.player_sheets
        set owner_id = new.id
        where assigned_discord_id = v_discord_id
          and owner_id is null;
    end if;

    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_auth_user();

-- 10. Row Level Security (RLS)
alter table public.account_code_registry enable row level security;
alter table public.gm_registry enable row level security;
alter table public.profiles enable row level security;
alter table public.player_sheets enable row level security;

-- account_code_registry e gm_registry: zero policies públicas (somente service_role / security definer)

drop policy if exists "profiles_select_self_or_gm" on public.profiles;
create policy "profiles_select_self_or_gm"
    on public.profiles for select
    using (id = auth.uid() or public.is_gm());

drop policy if exists "profiles_update_gm" on public.profiles;
create policy "profiles_update_gm"
    on public.profiles for update
    using (public.is_gm())
    with check (public.is_gm());

drop policy if exists "sheets_select_owner_or_gm" on public.player_sheets;
create policy "sheets_select_owner_or_gm"
    on public.player_sheets for select
    using (owner_id = auth.uid() or public.is_gm());

drop policy if exists "sheets_insert_gm_only" on public.player_sheets;
create policy "sheets_insert_gm_only"
    on public.player_sheets for insert
    with check (public.is_gm());

drop policy if exists "sheets_delete_gm_only" on public.player_sheets;
create policy "sheets_delete_gm_only"
    on public.player_sheets for delete
    using (public.is_gm());

drop policy if exists "sheets_update_owner_or_gm" on public.player_sheets;
create policy "sheets_update_owner_or_gm"
    on public.player_sheets for update
    using (owner_id = auth.uid() or public.is_gm())
    with check (owner_id = auth.uid() or public.is_gm());
