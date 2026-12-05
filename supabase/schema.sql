-- Subwaydex : schéma de la base Supabase.
-- À coller dans le SQL Editor du projet Supabase, puis « Run ».
-- Le script peut être relancé sans erreur.

-- 1. Table des visites : une ligne = une station visitée par une personne.
create table if not exists public.visits (
  -- Qui : l'utilisateur Supabase (anonyme pour l'instant, relié à un email plus tard).
  -- Par défaut, l'identifiant de la personne connectée. Si le compte est supprimé,
  -- ses visites le sont aussi.
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Quelle station : l'identifiant utilisé dans le code de l'app (ex. 'abbesses').
  station_id text not null,
  -- Quand : la date de la visite.
  visited_at timestamptz not null default now(),
  -- Une seule ligne par personne et par station. Cette clé sert aussi d'index
  -- pour retrouver vite les visites d'une personne.
  primary key (user_id, station_id)
);

comment on table public.visits is 'Stations visitées par chaque utilisateur de Subwaydex.';

-- 2. Row Level Security : sans règle qui l'autorise, aucune ligne n'est accessible.
alter table public.visits enable row level security;

-- 3. Droits de base : les visiteurs non connectés (anon) n'ont accès à rien ;
-- les utilisateurs connectés peuvent lire, ajouter et supprimer (pas modifier).
-- Les règles ci-dessous limitent ensuite ces droits à leurs propres lignes.
revoke all on table public.visits from anon, authenticated;
grant select, insert, delete on table public.visits to authenticated;

-- 4. Règles : chacun ne voit, n'ajoute et ne supprime que ses propres visites.
-- « (select auth.uid()) » plutôt que « auth.uid() » : Postgres le calcule une
-- seule fois par requête au lieu d'une fois par ligne (conseil de la doc Supabase).
drop policy if exists "Lire ses visites" on public.visits;
create policy "Lire ses visites" on public.visits
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Ajouter ses visites" on public.visits;
create policy "Ajouter ses visites" on public.visits
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Supprimer ses visites" on public.visits;
create policy "Supprimer ses visites" on public.visits
  for delete to authenticated
  using ((select auth.uid()) = user_id);
