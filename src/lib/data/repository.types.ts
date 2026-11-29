import type { AppUser, Match, Player, Referee, TournamentInfo, TournamentTeam } from '../../types';

export interface DataRepository {
  readonly backend: 'supabase' | 'local';

  listPlayers(): Promise<Player[]>;
  upsertPlayer(player: Player): Promise<void>;
  upsertPlayers(players: Player[]): Promise<void>;
  deletePlayer(id: string): Promise<void>;

  listTeams(): Promise<TournamentTeam[]>;
  upsertTeam(team: TournamentTeam): Promise<void>;
  deleteTeam(id: string): Promise<void>;

  listMatches(): Promise<Match[]>;
  getMatch(id: string): Promise<Match | null>;
  upsertMatch(match: Match): Promise<void>;
  deleteMatch(id: string): Promise<void>;

  getTournamentInfo(): Promise<TournamentInfo | null>;
  saveTournamentInfo(info: TournamentInfo): Promise<void>;

  listReferees(): Promise<Referee[]>;
  upsertReferee(referee: Referee): Promise<void>;
  deleteReferee(id: string): Promise<void>;

  listUsers(): Promise<AppUser[]>;
  saveUsers(users: AppUser[]): Promise<void>;
}
