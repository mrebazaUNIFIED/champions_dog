import { supabase } from '../supabase/client';
import { DEFAULT_USERS } from '../../types';
import type {
  AppUser,
  Match,
  MatchClockStatus,
  MatchEvent,
  MatchStage,
  MatchWalkover,
  Player,
  Position,
  Referee,
  SkillLevel,
  TournamentInfo,
  TournamentTeam,
} from '../../types';
import type { DataRepository } from './repository.types';

interface PlayerRow {
  id: string;
  full_name: string;
  photo_url: string | null;
  primary_position: Position;
  secondary_positions: Position[];
  level: SkillLevel;
  available: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

function rowToPlayer(row: PlayerRow): Player {
  return {
    id: row.id,
    fullName: row.full_name,
    photoUrl: row.photo_url ?? undefined,
    primaryPosition: row.primary_position,
    secondaryPositions: row.secondary_positions ?? [],
    level: row.level,
    available: row.available,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function playerToRow(player: Player): PlayerRow {
  return {
    id: player.id,
    full_name: player.fullName,
    photo_url: player.photoUrl ?? null,
    primary_position: player.primaryPosition,
    secondary_positions: player.secondaryPositions,
    level: player.level,
    available: player.available,
    notes: player.notes ?? null,
    created_at: player.createdAt,
    updated_at: player.updatedAt,
  };
}

const TOURNAMENT_INFO_ID = 'singleton';

interface TeamRow {
  id: string;
  name: string;
  color: string;
  logo_url: string | null;
  player_ids: string[];
  created_at: string;
  updated_at: string;
}

function rowToTeam(row: TeamRow): TournamentTeam {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    logoUrl: row.logo_url ?? undefined,
    playerIds: row.player_ids ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function teamToRow(team: TournamentTeam): TeamRow {
  return {
    id: team.id,
    name: team.name,
    color: team.color,
    logo_url: team.logoUrl ?? null,
    player_ids: team.playerIds,
    created_at: team.createdAt,
    updated_at: team.updatedAt,
  };
}

interface MatchRow {
  id: string;
  stage: MatchStage;
  phase: string;
  home_team_id: string;
  away_team_id: string;
  status: Match['status'];
  scheduled_at: string | null;
  home_lineup: string[];
  away_lineup: string[];
  events: MatchEvent[];
  clock_status: MatchClockStatus | null;
  clock_started_at: string | null;
  clock_elapsed_ms: number | null;
  referee_id: string | null;
  assistant_referee_id: string | null;
  home_guest_player_ids: string[] | null;
  away_guest_player_ids: string[] | null;
  walkover: MatchWalkover | null;
  created_at: string;
  updated_at: string;
}

/** Exportado para que el overlay de OBS (src/app/overlay) pueda mapear las filas que le
 * llegan por la suscripción de Supabase Realtime sin duplicar esta lógica. Los campos de
 * cronómetro usan `??` porque pueden no existir todavía si no se corrió la migración
 * 0010_match_clock. */
export function rowToMatch(row: MatchRow): Match {
  return {
    id: row.id,
    stage: row.stage,
    phase: row.phase,
    homeTeamId: row.home_team_id,
    awayTeamId: row.away_team_id,
    status: row.status,
    scheduledAt: row.scheduled_at ?? undefined,
    homeLineup: row.home_lineup ?? [],
    awayLineup: row.away_lineup ?? [],
    events: row.events ?? [],
    clockStatus: row.clock_status ?? 'idle',
    clockStartedAt: row.clock_started_at ?? undefined,
    clockElapsedMs: row.clock_elapsed_ms ?? 0,
    refereeId: row.referee_id ?? undefined,
    assistantRefereeId: row.assistant_referee_id ?? undefined,
    homeGuestPlayerIds: row.home_guest_player_ids ?? undefined,
    awayGuestPlayerIds: row.away_guest_player_ids ?? undefined,
    walkover: row.walkover ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function matchToRow(match: Match): MatchRow {
  return {
    id: match.id,
    stage: match.stage,
    phase: match.phase,
    home_team_id: match.homeTeamId,
    away_team_id: match.awayTeamId,
    status: match.status,
    scheduled_at: match.scheduledAt ?? null,
    home_lineup: match.homeLineup,
    away_lineup: match.awayLineup,
    events: match.events,
    clock_status: match.clockStatus,
    clock_started_at: match.clockStartedAt ?? null,
    clock_elapsed_ms: match.clockElapsedMs,
    referee_id: match.refereeId ?? null,
    assistant_referee_id: match.assistantRefereeId ?? null,
    home_guest_player_ids: match.homeGuestPlayerIds ?? null,
    away_guest_player_ids: match.awayGuestPlayerIds ?? null,
    walkover: match.walkover ?? null,
    created_at: match.createdAt,
    updated_at: match.updatedAt,
  };
}

interface RefereeRow {
  id: string;
  name: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

function rowToReferee(row: RefereeRow): Referee {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function refereeToRow(referee: Referee): RefereeRow {
  return {
    id: referee.id,
    name: referee.name,
    phone: referee.phone ?? null,
    created_at: referee.createdAt,
    updated_at: referee.updatedAt,
  };
}

const APP_USERS_ID = 'singleton';

export class SupabaseRepository implements DataRepository {
  readonly backend = 'supabase' as const;

  private client() {
    if (!supabase) throw new Error('Supabase no está configurado.');
    return supabase;
  }

  async listPlayers(): Promise<Player[]> {
    const { data, error } = await this.client().from('players').select('*').order('created_at');
    if (error) throw error;
    return (data as PlayerRow[]).map(rowToPlayer);
  }

  async upsertPlayer(player: Player): Promise<void> {
    const { error } = await this.client().from('players').upsert(playerToRow(player));
    if (error) throw error;
  }

  async upsertPlayers(players: Player[]): Promise<void> {
    if (players.length === 0) return;
    const { error } = await this.client()
      .from('players')
      .upsert(players.map(playerToRow));
    if (error) throw error;
  }

  async deletePlayer(id: string): Promise<void> {
    const { error } = await this.client().from('players').delete().eq('id', id);
    if (error) throw error;
  }

  async listTeams(): Promise<TournamentTeam[]> {
    const { data, error } = await this.client().from('teams').select('*').order('created_at');
    if (error) throw error;
    return (data as TeamRow[]).map(rowToTeam);
  }

  async upsertTeam(team: TournamentTeam): Promise<void> {
    const { error } = await this.client().from('teams').upsert(teamToRow(team));
    if (error) throw error;
  }

  async deleteTeam(id: string): Promise<void> {
    const { error } = await this.client().from('teams').delete().eq('id', id);
    if (error) throw error;
  }

  async listMatches(): Promise<Match[]> {
    const { data, error } = await this.client().from('matches').select('*').order('created_at');
    if (error) throw error;
    return (data as MatchRow[]).map(rowToMatch);
  }

  async getMatch(id: string): Promise<Match | null> {
    const { data, error } = await this.client().from('matches').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data ? rowToMatch(data as MatchRow) : null;
  }

  async upsertMatch(match: Match): Promise<void> {
    const { error } = await this.client().from('matches').upsert(matchToRow(match));
    if (error) throw error;
  }

  async deleteMatch(id: string): Promise<void> {
    const { error } = await this.client().from('matches').delete().eq('id', id);
    if (error) throw error;
  }

  async getTournamentInfo(): Promise<TournamentInfo | null> {
    const { data, error } = await this.client()
      .from('tournament_info')
      .select('data')
      .eq('id', TOURNAMENT_INFO_ID)
      .maybeSingle();
    if (error) throw error;
    return (data?.data as TournamentInfo) ?? null;
  }

  async saveTournamentInfo(info: TournamentInfo): Promise<void> {
    const { error } = await this.client()
      .from('tournament_info')
      .upsert({ id: TOURNAMENT_INFO_ID, data: info, updated_at: new Date().toISOString() });
    if (error) throw error;
  }

  async listReferees(): Promise<Referee[]> {
    const { data, error } = await this.client().from('referees').select('*').order('created_at');
    if (error) throw error;
    return (data as RefereeRow[]).map(rowToReferee);
  }

  async upsertReferee(referee: Referee): Promise<void> {
    const { error } = await this.client().from('referees').upsert(refereeToRow(referee));
    if (error) throw error;
  }

  async deleteReferee(id: string): Promise<void> {
    const { error } = await this.client().from('referees').delete().eq('id', id);
    if (error) throw error;
  }

  async listUsers(): Promise<AppUser[]> {
    const { data, error } = await this.client().from('app_users').select('data').eq('id', APP_USERS_ID).maybeSingle();
    if (error) throw error;
    const users = data?.data as AppUser[] | undefined;
    return users && users.length > 0 ? users : DEFAULT_USERS;
  }

  async saveUsers(users: AppUser[]): Promise<void> {
    const { error } = await this.client()
      .from('app_users')
      .upsert({ id: APP_USERS_ID, data: users, updated_at: new Date().toISOString() });
    if (error) throw error;
  }
}
