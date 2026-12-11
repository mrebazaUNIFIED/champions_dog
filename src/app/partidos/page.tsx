'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../../components/common/Icon';
import { MatchStatusBadge, WalkoverBadge } from '../../components/common/Badges';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Skeleton, SkeletonCircle } from '../../components/common/Skeleton';
import { TeamBadge } from '../../components/common/TeamBadge';
import { AddMatchModal } from '../../components/matches/AddMatchModal';
import { KnockoutBracket } from '../../components/matches/KnockoutBracket';
import { MatchDetailModal } from '../../components/matches/MatchDetailModal';
import { formatMatchDateTime } from '../../lib/formatMatchDateTime';
import { useCurrentUser } from '../../store/useAuthStore';
import { useMatchesStore } from '../../store/useMatchesStore';
import { useRefereesStore } from '../../store/useRefereesStore';
import { useTeamsStore } from '../../store/useTeamsStore';
import { matchScore, type Match, type Referee, type TournamentTeam } from '../../types';

/** Partidos sin hora cargada quedan al final; el resto se ordena por hora de juego. */
function byScheduledAt(a: Match, b: Match): number {
  if (!a.scheduledAt && !b.scheduledAt) return 0;
  if (!a.scheduledAt) return 1;
  if (!b.scheduledAt) return -1;
  return a.scheduledAt.localeCompare(b.scheduledAt);
}

function MatchCard({
  m,
  teams,
  referees,
  onSelect,
}: {
  m: Match;
  teams: TournamentTeam[];
  referees: Referee[];
  onSelect: (id: string) => void;
}) {
  const score = matchScore(m);
  const home = teams.find((t) => t.id === m.homeTeamId);
  const away = teams.find((t) => t.id === m.awayTeamId);
  const when = formatMatchDateTime(m.scheduledAt);
  const referee = referees.find((r) => r.id === m.refereeId);
  return (
    <button onClick={() => onSelect(m.id)} className="pitch-card p-3 text-left transition hover:border-primary/40">
      <div className="mb-2 flex flex-wrap items-center justify-center gap-1.5">
        <MatchStatusBadge status={m.status} />
        {m.walkover && <WalkoverBadge />}
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
          {home ? (
            home.logoUrl ? (
              <Image src={home.logoUrl} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <TeamBadge name={home.name} color={home.color} size={32} />
            )
          ) : (
            <div className="h-8 w-8" />
          )}
          <span className="w-full truncate text-xs font-medium text-on-surface">{home?.name ?? '—'}</span>
        </div>
        <span className="shrink-0 px-1 font-display text-2xl text-on-surface">
          {score.home} : {score.away}
        </span>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
          {away ? (
            away.logoUrl ? (
              <Image src={away.logoUrl} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <TeamBadge name={away.name} color={away.color} size={32} />
            )
          ) : (
            <div className="h-8 w-8" />
          )}
          <span className="w-full truncate text-xs font-medium text-on-surface">{away?.name ?? '—'}</span>
        </div>
      </div>
      {when && <p className="mt-2 text-center text-[11px] text-on-surface-variant">{when}</p>}
      {referee && (
        <p className="mt-1 flex items-center justify-center gap-1 text-[11px] text-on-surface-variant">
          <Icon name="sports" className="text-sm" /> {referee.name}
        </p>
      )}
    </button>
  );
}

function MatchCardSkeleton() {
  return (
    <div className="pitch-card p-3">
      <div className="mb-2 flex items-center justify-center">
        <Skeleton className="h-4 w-20 rounded-full" />
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <SkeletonCircle size={32} />
          <Skeleton className="h-3 w-14" />
        </div>
        <Skeleton className="h-6 w-10 shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <SkeletonCircle size={32} />
          <Skeleton className="h-3 w-14" />
        </div>
      </div>
      <Skeleton className="mx-auto mt-2 h-3 w-24" />
    </div>
  );
}

export default function PartidosPage() {
  const teams = useTeamsStore((s) => s.teams);
  const loadTeams = useTeamsStore((s) => s.load);
  const teamsLoaded = useTeamsStore((s) => s.loaded);

  const matches = useMatchesStore((s) => s.matches);
  const loadMatches = useMatchesStore((s) => s.load);
  const matchesLoaded = useMatchesStore((s) => s.loaded);
  const addMatch = useMatchesStore((s) => s.addMatch);

  const referees = useRefereesStore((s) => s.referees);
  const currentUser = useCurrentUser();

  const [addOpen, setAddOpen] = useState(false);
  const [addPrefillRound, setAddPrefillRound] = useState<string | null>(null);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [stageView, setStageView] = useState<'fecha' | 'eliminatoria'>('fecha');
  const [fechaFilter, setFechaFilter] = useState<number | 'all'>('all');

  function openAddMatch(round?: string) {
    setAddPrefillRound(round ?? null);
    setAddOpen(true);
  }

  useEffect(() => {
    if (!teamsLoaded) void loadTeams();
  }, [teamsLoaded, loadTeams]);

  useEffect(() => {
    if (!matchesLoaded) void loadMatches();
  }, [matchesLoaded, loadMatches]);

  const matchStats = useMemo(() => {
    const finished = matches.filter((m) => m.status === 'finished');
    const draws = finished.filter((m) => {
      const s = matchScore(m);
      return s.home === s.away;
    }).length;
    const goals = finished.reduce((sum, m) => {
      const s = matchScore(m);
      return sum + s.home + s.away;
    }, 0);
    return { played: finished.length, draws, goals, avg: finished.length > 0 ? goals / finished.length : 0 };
  }, [matches]);

  const fechaGroups = useMemo(() => {
    const groups = new Map<number, Match[]>();
    for (const m of matches) {
      if (m.stage !== 'fecha') continue;
      const n = Number(/^Fecha (\d+)$/.exec(m.phase)?.[1] ?? 0);
      const list = groups.get(n) ?? [];
      list.push(m);
      groups.set(n, list);
    }
    for (const list of groups.values()) {
      list.sort(byScheduledAt);
    }
    return [...groups.entries()].sort((a, b) => a[0] - b[0]);
  }, [matches]);

  const visibleFechaGroups = useMemo(
    () => (fechaFilter === 'all' ? fechaGroups : fechaGroups.filter(([n]) => n === fechaFilter)),
    [fechaGroups, fechaFilter],
  );

  const knockoutMatches = useMemo(() => matches.filter((m) => m.stage === 'eliminatoria'), [matches]);

  const nextFechaNumber = useMemo(() => {
    const numbers = matches
      .filter((m) => m.stage === 'fecha')
      .map((m) => Number(/^Fecha (\d+)$/.exec(m.phase)?.[1]))
      .filter((n) => Number.isFinite(n));
    return numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
  }, [matches]);

  const dataReady = teamsLoaded && matchesLoaded;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-on-surface">Partidos</h2>
          <p className="text-sm text-on-surface-variant">Fixture por fecha y fase eliminatoria.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            value={stageView}
            onChange={(e) => setStageView(e.target.value as 'fecha' | 'eliminatoria')}
            className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm font-medium text-on-surface outline-none focus:border-primary"
          >
            <option value="fecha">Fechas de liga</option>
            <option value="eliminatoria">Fase eliminatoria</option>
          </select>
          {stageView === 'fecha' && fechaGroups.length > 0 && (
            <select
              value={fechaFilter}
              onChange={(e) => setFechaFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm font-medium text-on-surface outline-none focus:border-primary"
            >
              <option value="all">Todas las fechas</option>
              {fechaGroups.map(([n]) => (
                <option key={n} value={n}>
                  Fecha {n}
                </option>
              ))}
            </select>
          )}
          {currentUser && (
            <Button onClick={() => openAddMatch()} disabled={teams.length < 2}>
              <Icon name="add" /> Agregar partido
            </Button>
          )}
        </div>
      </div>

      {!dataReady ? (
        <Card className="grid grid-cols-4 divide-x divide-outline-variant p-0">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 py-3">
              <Skeleton className="h-6 w-8" />
              <Skeleton className="h-2.5 w-14" />
            </div>
          ))}
        </Card>
      ) : (
        matches.length > 0 && (
          <Card className="grid grid-cols-4 divide-x divide-outline-variant p-0">
            {[
              { label: 'Juegos', value: matchStats.played },
              { label: 'Empates', value: matchStats.draws },
              { label: 'Goles', value: matchStats.goals },
              { label: 'Promedio', value: matchStats.avg.toFixed(1) },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center gap-0.5 py-3 text-center">
                <span className="font-display text-xl text-on-surface">{stat.value}</span>
                <span className="font-label text-[9px] uppercase text-on-surface-variant">{stat.label}</span>
              </div>
            ))}
          </Card>
        )
      )}

      {dataReady && matches.length === 0 && (
        <Card className="py-10 text-center text-sm text-on-surface-variant">Todavía no hay partidos cargados.</Card>
      )}

      {!dataReady ? (
        <div className="space-y-3">
          <Skeleton className="h-3 w-20" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <MatchCardSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : stageView === 'fecha' ? (
        visibleFechaGroups.length > 0 ? (
          <div className="space-y-6">
            <h3 className="font-display text-xl font-bold text-on-surface">Fechas de liga</h3>
            {visibleFechaGroups.map(([n, group]) => (
              <div key={n} className="space-y-3">
                <p className="font-label text-xs uppercase tracking-wide text-on-surface-variant">Fecha {n}</p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {group.map((m) => (
                    <MatchCard key={m.id} m={m} teams={teams} referees={referees} onSelect={setSelectedMatchId} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          matches.length > 0 && (
            <Card className="py-10 text-center text-sm text-on-surface-variant">Todavía no hay partidos de fecha de liga cargados.</Card>
          )
        )
      ) : (
        <div className="space-y-3">
          <h3 className="font-display text-xl font-bold text-on-surface">Fase eliminatoria</h3>
          <Card>
            <KnockoutBracket
              matches={knockoutMatches}
              teams={teams}
              onSelect={setSelectedMatchId}
              onCreate={currentUser ? openAddMatch : undefined}
            />
          </Card>
        </div>
      )}

      <AddMatchModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        teams={teams}
        referees={referees}
        nextFechaNumber={nextFechaNumber}
        initialStage={addPrefillRound ? 'eliminatoria' : 'fecha'}
        initialRound={addPrefillRound ?? undefined}
        onSubmit={async (input) => {
          await addMatch(input);
        }}
      />
      <MatchDetailModal matchId={selectedMatchId} onClose={() => setSelectedMatchId(null)} />
    </div>
  );
}
