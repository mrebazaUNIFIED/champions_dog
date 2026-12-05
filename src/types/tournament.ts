export interface TournamentTeam {
  id: string;
  name: string;
  color: string;
  logoUrl?: string;
  playerIds: string[];
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_TEAM_COLORS = [
  '#16a34a', // verde
  '#ef4444', // rojo
  '#64748b', // gris
  '#15803d', // verde oscuro
  '#991b1b', // rojo oscuro
  '#334155', // gris oscuro
];

export type MatchStatus = 'scheduled' | 'live' | 'finished';
export type MatchEventType = 'goal' | 'yellow' | 'red';

export const MATCH_STATUS_LABELS: Record<MatchStatus, string> = {
  scheduled: 'Por jugarse',
  live: 'En vivo',
  finished: 'Finalizado',
};

/** Etapa del campeonato: fechas de liga (suman a la tabla de posiciones) o eliminatorias
 * (cuartos, semis, final... se juegan aparte y no afectan la tabla). */
export type MatchStage = 'fecha' | 'eliminatoria';

export const MATCH_STAGE_LABELS: Record<MatchStage, string> = {
  fecha: 'Fecha de liga',
  eliminatoria: 'Eliminatoria',
};

export const KNOCKOUT_ROUND_PRESETS = ['Semifinal', 'Tercer puesto', 'Final'];

/** Máximo de jugadores "jale" (prestados de otro equipo o invitados) por equipo en un partido. */
export const MAX_GUEST_PLAYERS_PER_TEAM = 2;

/** Resultado por reclamo/W.O.: se fuerza el marcador (normalmente 3-0) sin cargar goles
 * reales de jugadores, para cuando el equipo rival no se presentó o perdió un reclamo. */
export interface MatchWalkover {
  winnerTeamId: string;
  winnerScore: number;
  loserScore: number;
}

export interface MatchEvent {
  id: string;
  type: MatchEventType;
  teamId: string;
  playerId: string;
  minute?: number;
  createdAt: string;
}

/** Estado del cronómetro del partido, para el overlay de transmisión (OBS). */
export type MatchClockStatus = 'idle' | 'running' | 'paused';

export interface Match {
  id: string;
  stage: MatchStage;
  phase: string;
  homeTeamId: string;
  awayTeamId: string;
  status: MatchStatus;
  scheduledAt?: string;
  refereeId?: string;
  assistantRefereeId?: string;
  homeLineup: string[];
  awayLineup: string[];
  /** Jugadores "jale" del local/visitante en este partido puntual (máx. `MAX_GUEST_PLAYERS_PER_TEAM`
   * cada uno). Sus goles/tarjetas suman al marcador del partido, pero `topScorers`/`cardTally`
   * los excluyen porque no son del plantel real de ese equipo. */
  homeGuestPlayerIds?: string[];
  awayGuestPlayerIds?: string[];
  /** Si está presente, anula el marcador calculado por goles (ver `matchScore`). */
  walkover?: MatchWalkover;
  events: MatchEvent[];
  clockStatus: MatchClockStatus;
  /** ISO del último "reanudar"; sólo tiene sentido mientras `clockStatus === 'running'`. */
  clockStartedAt?: string;
  /** Milisegundos acumulados de los tramos ya corridos (sin contar el tramo en curso). */
  clockElapsedMs: number;
  createdAt: string;
  updatedAt: string;
}

export type MatchInput = Omit<
  Match,
  'id' | 'events' | 'clockStatus' | 'clockStartedAt' | 'clockElapsedMs' | 'createdAt' | 'updatedAt'
>;

/** Milisegundos transcurridos del cronómetro del partido a un instante dado (por defecto, ahora). */
export function matchClockMs(
  match: Pick<Match, 'clockStatus' | 'clockStartedAt' | 'clockElapsedMs'>,
  now: number = Date.now(),
): number {
  if (match.clockStatus === 'running' && match.clockStartedAt) {
    return match.clockElapsedMs + Math.max(0, now - new Date(match.clockStartedAt).getTime());
  }
  return match.clockElapsedMs;
}

export type TournamentStatus = 'preparacion' | 'en_curso' | 'finalizado';

export const TOURNAMENT_STATUS_LABELS: Record<TournamentStatus, string> = {
  preparacion: 'En preparación',
  en_curso: 'En curso',
  finalizado: 'Finalizado',
};

export interface TournamentInfo {
  name: string;
  periodStart?: string;
  periodEnd?: string;
  status: TournamentStatus;
  organizer?: string;
  bannerUrl?: string;
  updatedAt: string;
}

export function defaultTournamentInfo(): TournamentInfo {
  return {
    name: '4.º Campeonato Perritos Locos',
    status: 'preparacion',
    updatedAt: new Date().toISOString(),
  };
}

/** Goles de cada equipo en un partido: si hay un resultado por reclamo/W.O. cargado, ese
 * marcador manda; si no, se cuentan los eventos `goal`. */
export function matchScore(
  match: Pick<Match, 'events' | 'homeTeamId' | 'awayTeamId' | 'walkover'>,
): { home: number; away: number } {
  if (match.walkover) {
    const { winnerTeamId, winnerScore, loserScore } = match.walkover;
    return winnerTeamId === match.homeTeamId
      ? { home: winnerScore, away: loserScore }
      : { home: loserScore, away: winnerScore };
  }

  let home = 0;
  let away = 0;
  for (const event of match.events) {
    if (event.type !== 'goal') continue;
    if (event.teamId === match.homeTeamId) home += 1;
    else if (event.teamId === match.awayTeamId) away += 1;
  }
  return { home, away };
}

export interface StandingRow {
  teamId: string;
  points: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  percentage: number;
}

/** Tabla de posiciones, solo a partir de partidos de fecha de liga ya finalizados (las
 * eliminatorias se juegan aparte y no suman). 3 puntos por victoria, 1 por empate. */
export function computeStandings(teams: TournamentTeam[], matches: Match[]): StandingRow[] {
  const rows = new Map<string, StandingRow>();
  for (const team of teams) {
    rows.set(team.id, {
      teamId: team.id,
      points: 0,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDiff: 0,
      percentage: 0,
    });
  }

  for (const match of matches) {
    if (match.status !== 'finished' || match.stage !== 'fecha') continue;
    const home = rows.get(match.homeTeamId);
    const away = rows.get(match.awayTeamId);
    if (!home || !away) continue;

    const { home: homeGoals, away: awayGoals } = matchScore(match);
    home.played += 1;
    away.played += 1;
    home.goalsFor += homeGoals;
    home.goalsAgainst += awayGoals;
    away.goalsFor += awayGoals;
    away.goalsAgainst += homeGoals;

    if (homeGoals > awayGoals) {
      home.won += 1;
      home.points += 3;
      away.lost += 1;
    } else if (homeGoals < awayGoals) {
      away.won += 1;
      away.points += 3;
      home.lost += 1;
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
    }
  }

  for (const row of rows.values()) {
    row.goalDiff = row.goalsFor - row.goalsAgainst;
    row.percentage = row.played > 0 ? Math.round((row.points / (row.played * 3)) * 100) : 0;
  }

  return [...rows.values()].sort(
    (a, b) => b.points - a.points || b.goalDiff - a.goalDiff || b.goalsFor - a.goalsFor,
  );
}

export interface PlayerTally {
  playerId: string;
  teamId: string;
  count: number;
}

/** Si el evento lo metió un jugador "jale" de ese partido, no cuenta para los rankings:
 * no es parte real del plantel de ese equipo. */
function isGuestEvent(match: Match, event: MatchEvent): boolean {
  const guestIds = event.teamId === match.homeTeamId ? match.homeGuestPlayerIds : match.awayGuestPlayerIds;
  return guestIds?.includes(event.playerId) ?? false;
}

/** Goleadores: cantidad de goles por jugador, de mayor a menor (sin contar jales). */
export function topScorers(matches: Match[]): PlayerTally[] {
  const tally = new Map<string, PlayerTally>();
  for (const match of matches) {
    for (const event of match.events) {
      if (event.type !== 'goal') continue;
      if (isGuestEvent(match, event)) continue;
      const existing = tally.get(event.playerId);
      if (existing) existing.count += 1;
      else tally.set(event.playerId, { playerId: event.playerId, teamId: event.teamId, count: 1 });
    }
  }
  return [...tally.values()].sort((a, b) => b.count - a.count);
}

export interface CardTally {
  playerId: string;
  teamId: string;
  yellow: number;
  red: number;
}

/** Sanciones: tarjetas amarillas y rojas por jugador, de mayor a menor total (sin contar jales). */
export function cardTally(matches: Match[]): CardTally[] {
  const tally = new Map<string, CardTally>();
  for (const match of matches) {
    for (const event of match.events) {
      if (event.type !== 'yellow' && event.type !== 'red') continue;
      if (isGuestEvent(match, event)) continue;
      const existing = tally.get(event.playerId) ?? { playerId: event.playerId, teamId: event.teamId, yellow: 0, red: 0 };
      if (event.type === 'yellow') existing.yellow += 1;
      else existing.red += 1;
      tally.set(event.playerId, existing);
    }
  }
  return [...tally.values()].sort((a, b) => b.yellow + b.red - (a.yellow + a.red));
}
