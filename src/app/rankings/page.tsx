'use client';

import { useEffect } from 'react';
import { Card, CardTitle } from '../../components/common/Card';
import { Skeleton, SkeletonCircle } from '../../components/common/Skeleton';
import { TeamBadge } from '../../components/common/TeamBadge';
import { useMatchesStore } from '../../store/useMatchesStore';
import { usePlayersStore } from '../../store/usePlayersStore';
import { useTeamsStore } from '../../store/useTeamsStore';
import { cardTally, topScorers } from '../../types';

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export default function RankingsPage() {
  const matches = useMatchesStore((s) => s.matches);
  const loadMatches = useMatchesStore((s) => s.load);
  const matchesLoaded = useMatchesStore((s) => s.loaded);

  const teams = useTeamsStore((s) => s.teams);
  const loadTeams = useTeamsStore((s) => s.load);
  const teamsLoaded = useTeamsStore((s) => s.loaded);

  const players = usePlayersStore((s) => s.players);
  const loadPlayers = usePlayersStore((s) => s.load);
  const playersLoaded = usePlayersStore((s) => s.loaded);

  useEffect(() => {
    if (!matchesLoaded) void loadMatches();
  }, [matchesLoaded, loadMatches]);
  useEffect(() => {
    if (!teamsLoaded) void loadTeams();
  }, [teamsLoaded, loadTeams]);
  useEffect(() => {
    if (!playersLoaded) void loadPlayers();
  }, [playersLoaded, loadPlayers]);

  const scorers = topScorers(matches);
  const cards = cardTally(matches);
  const dataReady = matchesLoaded && teamsLoaded && playersLoaded;

  function playerName(id: string) {
    return players.find((p) => p.id === id)?.fullName ?? '—';
  }
  function team(id: string) {
    return teams.find((t) => t.id === id);
  }
  function teamName(id: string) {
    return team(id)?.name ?? '—';
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-on-surface">Rankings</h2>
        <p className="text-sm text-on-surface-variant">Goleadores y sanciones del torneo.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-outline-variant p-5">
            <CardTitle>Goleadores</CardTitle>
          </div>
          <div className="divide-y divide-outline-variant">
            {!dataReady &&
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                  <Skeleton className="h-5 w-4" />
                  <SkeletonCircle size={44} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-6 w-6" />
                </div>
              ))}
            {dataReady && scorers.length === 0 && <p className="px-5 py-6 text-sm text-on-surface-variant">Todavía no hay goles cargados.</p>}
            {dataReady && scorers.map((s, i) => {
              const t = team(s.teamId);
              return (
                <div key={s.playerId} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="w-6 shrink-0 text-center font-display text-lg font-bold text-on-surface-variant">{i + 1}</span>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 font-display text-sm font-bold text-primary">
                    {initialsOf(playerName(s.playerId))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-on-surface">{playerName(s.playerId)}</p>
                    <p className="flex items-center gap-1 text-xs text-on-surface-variant">
                      {t && <TeamBadge name={t.name} color={t.color} size={14} />}
                      {teamName(s.teamId)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-2xl font-bold leading-none text-on-surface">{s.count}</p>
                    <p className="font-label text-[9px] uppercase text-on-surface-variant">Goles</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="overflow-hidden p-0">
          <div className="border-b border-outline-variant p-5">
            <CardTitle>Sanciones</CardTitle>
          </div>
          <div className="divide-y divide-outline-variant">
            {!dataReady &&
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                  <Skeleton className="h-5 w-4" />
                  <SkeletonCircle size={44} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-6 w-10" />
                </div>
              ))}
            {dataReady && cards.length === 0 && <p className="px-5 py-6 text-sm text-on-surface-variant">Todavía no hay tarjetas cargadas.</p>}
            {dataReady && cards.map((c, i) => {
              const t = team(c.teamId);
              return (
                <div key={c.playerId} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="w-6 shrink-0 text-center font-display text-lg font-bold text-on-surface-variant">{i + 1}</span>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-secondary-container/25 bg-secondary-container/10 font-display text-sm font-bold text-secondary-fixed">
                    {initialsOf(playerName(c.playerId))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-on-surface">{playerName(c.playerId)}</p>
                    <p className="flex items-center gap-1 text-xs text-on-surface-variant">
                      {t && <TeamBadge name={t.name} color={t.color} size={14} />}
                      {teamName(c.teamId)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {c.yellow > 0 && (
                      <span className="flex items-center gap-1 rounded-lg border border-outline-variant px-2 py-1 text-sm font-bold text-on-surface">
                        <span className="h-3.5 w-2.5 rounded-sm bg-yellow-400" /> {c.yellow}
                      </span>
                    )}
                    {c.red > 0 && (
                      <span className="flex items-center gap-1 rounded-lg border border-secondary-container/30 bg-secondary-container/10 px-2 py-1 text-sm font-bold text-secondary-fixed">
                        <span className="h-3.5 w-2.5 rounded-sm bg-secondary-container" /> {c.red}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
