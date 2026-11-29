-- 4.º Campeonato Perritos Locos - árbitros asignables a cada partido (principal y
-- secundario opcional) y los 3 usuarios fijos que pueden loguearse para modificar
-- resultados (login simple por nick, no es autenticación real de Supabase Auth).
create table if not exists referees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table matches add column if not exists referee_id uuid references referees(id) on delete set null;
alter table matches add column if not exists assistant_referee_id uuid references referees(id) on delete set null;

create table if not exists app_users (
  id text primary key default 'singleton',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table referees enable row level security;
alter table app_users enable row level security;

create policy "referees_all" on referees for all using (true) with check (true);
create policy "app_users_all" on app_users for all using (true) with check (true);
