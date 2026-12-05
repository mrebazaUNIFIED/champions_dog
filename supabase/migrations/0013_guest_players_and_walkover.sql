-- 4.º Campeonato Perritos Locos - jugadores "jale" (prestados, hasta 2 por equipo por
-- partido: sus goles/tarjetas suman al marcador pero no a los rankings) y resultado por
-- reclamo/W.O. (marcador forzado sin goles reales, ej. 3-0 cuando el rival no se presentó).
alter table matches add column if not exists home_guest_player_ids jsonb not null default '[]'::jsonb;
alter table matches add column if not exists away_guest_player_ids jsonb not null default '[]'::jsonb;
alter table matches add column if not exists walkover jsonb;
