'use client';

import Image from 'next/image';
import { useEffect, useMemo } from 'react';
import { Card } from '../../components/common/Card';
import { Skeleton, SkeletonCircle } from '../../components/common/Skeleton';
import { TeamBadge } from '../../components/common/TeamBadge';
import { useMatchesStore } from '../../store/useMatchesStore';
import { useTeamsStore } from '../../store/useTeamsStore';
import { computeStandings, matchScore, type Match } from '../../types';

const RESULT_COLORS: Record<'W' | 'D' | 'L', string> = {
  W: 'bg-primary text-on-primary',
  D: 'bg-surface-container-highest text-on-surface-variant',
  L: 'bg-secondary-container text-white',
};

/** Resultado (V/E/D) de los últimos 5 partidos finalizados de un equipo, del más viejo al más nuevo. */
function lastResults(teamId: string, matches: Match[]): Array<'W' | 'D' | 'L'> {
  const finished = matches
    .filter((m) => m.status === 'finished' && (m.homeTeamId === teamId || m.awayTeamId === teamId))
    .sort((a, b) => (a.scheduledAt ?? a.createdAt).localeCompare(b.scheduledAt ?? b.createdAt))
    .slice(-5);

  return finished.map((m) => {
    const { home, away } = matchScore(m);
    const isHome = m.homeTeamId === teamId;
    const own = isHome ? home : away;
    const opponent = isHome ? away : home;
    if (own > opponent) return 'W';
    if (own < opponent) return 'L';
    return 'D';
  });
}

export default function ClasificacionPage() {
  const teams = useTeamsStore((s) => s.teams);
  const loadTeams = useTeamsStore((s) => s.load);
  const teamsLoaded = useTeamsStore((s) => s.loaded);

  const matches = useMatchesStore((s) => s.matches);
  const loadMatches = useMatchesStore((s) => s.load);
  const matchesLoaded = useMatchesStore((s) => s.loaded);

  useEffect(() => {
    if (!teamsLoaded) void loadTeams();
  }, [teamsLoaded, loadTeams]);

  useEffect(() => {
    if (!matchesLoaded) void loadMatches();
  }, [matchesLoaded, loadMatches]);

  const standings = useMemo(() => computeStandings(teams, matches), [teams, matches]);

  function team(id: string) {
    return teams.find((t) => t.id === id);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-on-surface">Clasificación</h2>
        <p className="text-sm text-on-surface-variant">Tabla de posiciones del torneo.</p>
      </div>

      <Card className="overflow-x-auto p-0">
        {!teamsLoaded || !matchesLoaded ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-outline-variant text-left text-xs uppercase tracking-wide text-on-surface-variant">
                <th className="px-4 py-3">Pos</th>
                <th className="px-4 py-3">Equipo</th>
                <th className="px-3 py-3 text-center">PTS</th>
                <th className="px-3 py-3 text-center">J</th>
                <th className="px-3 py-3 text-center">G</th>
                <th className="px-3 py-3 text-center">E</th>
                <th className="px-3 py-3 text-center">P</th>
                <th className="px-3 py-3 text-center">GF</th>
                <th className="px-3 py-3 text-center">GC</th>
                <th className="px-3 py-3 text-center">DIF</th>
                <th className="px-3 py-3 text-center">%</th>
                <th className="px-3 py-3 text-center">Últimos 5</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-outline-variant last:border-0">
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-4" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <SkeletonCircle size={24} />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </td>
                  {Array.from({ length: 9 }).map((__, j) => (
                    <td key={j} className="px-3 py-3 text-center">
                      <Skeleton className="mx-auto h-4 w-6" />
                    </td>
                  ))}
                  <td className="px-3 py-3">
                    <Skeleton className="mx-auto h-5 w-24" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : teams.length === 0 ? (
          <p className="p-6 text-center text-sm text-on-surface-variant">Todavía no hay equipos cargados.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-outline-variant text-left text-xs uppercase tracking-wide text-on-surface-variant">
                <th className="px-4 py-3">Pos</th>
                <th className="px-4 py-3">Equipo</th>
                <th className="px-3 py-3 text-center">PTS</th>
                <th className="px-3 py-3 text-center">J</th>
                <th className="px-3 py-3 text-center">G</th>
                <th className="px-3 py-3 text-center">E</th>
                <th className="px-3 py-3 text-center">P</th>
                <th className="px-3 py-3 text-center">GF</th>
                <th className="px-3 py-3 text-center">GC</th>
                <th className="px-3 py-3 text-center">DIF</th>
                <th className="px-3 py-3 text-center">%</th>
                <th className="px-3 py-3 text-center">Últimos 5</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row, i) => {
                const t = team(row.teamId);
                if (!t) return null;
                return (
                  <tr key={row.teamId} className="border-b border-outline-variant last:border-0">
                    <td className="px-4 py-3 font-semibold text-on-surface">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {t.logoUrl ? (
                          <Image src={t.logoUrl} alt="" width={24} height={24} className="h-6 w-6 rounded-full object-cover" />
                        ) : (
                          <TeamBadge name={t.name} color={t.color} size={24} />
                        )}
                        <span className="font-medium text-on-surface">{t.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center font-bold text-on-surface">{row.points}</td>
                    <td className="px-3 py-3 text-center text-on-surface-variant">{row.played}</td>
                    <td className="px-3 py-3 text-center text-on-surface-variant">{row.won}</td>
                    <td className="px-3 py-3 text-center text-on-surface-variant">{row.drawn}</td>
                    <td className="px-3 py-3 text-center text-on-surface-variant">{row.lost}</td>
                    <td className="px-3 py-3 text-center text-on-surface-variant">{row.goalsFor}</td>
                    <td className="px-3 py-3 text-center text-on-surface-variant">{row.goalsAgainst}</td>
                    <td className="px-3 py-3 text-center text-on-surface-variant">{row.goalDiff}</td>
                    <td className="px-3 py-3 text-center text-on-surface-variant">{row.percentage}</td>
                    <td className="px-3 py-3">
                      <div className="flex justify-center gap-1">
                        {lastResults(row.teamId, matches).map((result, idx) => (
                          <span
                            key={idx}
                            className={`flex h-5 w-5 items-center justify-center rounded font-label text-[9px] ${RESULT_COLORS[result]}`}
                          >
                            {result}
                          </span>
                        ))}
                        {lastResults(row.teamId, matches).length === 0 && (
                          <span className="text-xs text-on-surface-variant">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
