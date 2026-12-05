'use client';

import clsx from 'clsx';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { Icon } from '../common/Icon';
import { Button } from '../common/Button';
import { MatchStatusBadge } from '../common/Badges';
import { Modal } from '../common/Modal';
import { TeamBadge } from '../common/TeamBadge';
import { LoginModal } from '../auth/LoginModal';
import { GuestPlayerPicker } from './GuestPlayerPicker';
import { RefereeSelect } from './RefereeSelect';
import { formatClock, useMatchClockMs } from '../../hooks/useMatchClock';
import { formatMatchDateTime } from '../../lib/formatMatchDateTime';
import { useCurrentUser } from '../../store/useAuthStore';
import { usePlayersStore } from '../../store/usePlayersStore';
import { useMatchesStore } from '../../store/useMatchesStore';
import { useRefereesStore } from '../../store/useRefereesStore';
import { useTeamsStore } from '../../store/useTeamsStore';
import {
  KNOCKOUT_ROUND_PRESETS,
  MATCH_STATUS_LABELS,
  MAX_GUEST_PLAYERS_PER_TEAM,
  matchScore,
  type MatchEvent,
  type MatchStatus,
  type TournamentTeam,
} from '../../types';

interface Props {
  matchId: string | null;
  onClose: () => void;
}

const STATUS_OPTIONS: MatchStatus[] = ['scheduled', 'live', 'finished'];
const STATUS_ICONS: Record<MatchStatus, string> = { scheduled: 'schedule', live: 'sensors', finished: 'check_circle' };

function eventLabel(event: MatchEvent, name: string): string {
  if (event.type === 'goal') return `¡Gol! — ${name}`;
  if (event.type === 'yellow') return `Tarjeta amarilla — ${name}`;
  return `Tarjeta roja — ${name}`;
}

export function MatchDetailModal({ matchId, onClose }: Props) {
  const matches = useMatchesStore((s) => s.matches);
  const updateMatch = useMatchesStore((s) => s.updateMatch);
  const deleteMatch = useMatchesStore((s) => s.deleteMatch);
  const addEvent = useMatchesStore((s) => s.addEvent);
  const removeEvent = useMatchesStore((s) => s.removeEvent);
  const startClock = useMatchesStore((s) => s.startClock);
  const pauseClock = useMatchesStore((s) => s.pauseClock);
  const resetClock = useMatchesStore((s) => s.resetClock);
  const teams = useTeamsStore((s) => s.teams);
  const players = usePlayersStore((s) => s.players);
  const referees = useRefereesStore((s) => s.referees);
  const currentUser = useCurrentUser();
  const [overlayCopied, setOverlayCopied] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const canEdit = Boolean(currentUser);

  const match = matches.find((m) => m.id === matchId) ?? null;
  const homeTeam = teams.find((t) => t.id === match?.homeTeamId);
  const awayTeam = teams.find((t) => t.id === match?.awayTeamId);
  const clockMs = useMatchClockMs(match);

  const feed = useMemo(() => {
    if (!match) return [];
    return [...match.events].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [match]);

  function playerName(id: string) {
    return players.find((p) => p.id === id)?.fullName ?? '—';
  }

  if (!match || !homeTeam || !awayTeam) return null;

  const score = matchScore(match);

  function overlayUrl() {
    return `${window.location.origin}/overlay/${match!.id}`;
  }

  async function copyOverlayUrl() {
    try {
      await navigator.clipboard.writeText(overlayUrl());
      setOverlayCopied(true);
      setTimeout(() => setOverlayCopied(false), 2000);
    } catch {
      // portapapeles no disponible (ej. sin HTTPS); el botón "Abrir overlay" sigue funcionando igual.
    }
  }

  function renderRoster(team: TournamentTeam) {
    const isHome = team.id === homeTeam!.id;
    const guestIds = (isHome ? match!.homeGuestPlayerIds : match!.awayGuestPlayerIds) ?? [];
    const rosterIds = [...team.playerIds, ...guestIds.filter((id) => !team.playerIds.includes(id))];

    function addGuest(playerId: string) {
      void updateMatch(
        match!.id,
        isHome ? { homeGuestPlayerIds: [...guestIds, playerId] } : { awayGuestPlayerIds: [...guestIds, playerId] },
      );
    }

    function removeGuest(playerId: string) {
      void updateMatch(
        match!.id,
        isHome
          ? { homeGuestPlayerIds: guestIds.filter((id) => id !== playerId) }
          : { awayGuestPlayerIds: guestIds.filter((id) => id !== playerId) },
      );
    }

    return (
      <div className="flex-1 space-y-2 rounded-xl border border-outline-variant p-3">
        <div className="flex min-w-0 items-center gap-2 border-b border-outline-variant pb-2">
          {team.logoUrl ? (
            <Image src={team.logoUrl} alt="" width={28} height={28} className="h-7 w-7 shrink-0 rounded-full object-cover" />
          ) : (
            <TeamBadge name={team.name} color={team.color} size={28} className="shrink-0" />
          )}
          <p className="min-w-0 truncate font-display text-lg text-on-surface">{team.name}</p>
        </div>
        <div className="space-y-1.5">
          {rosterIds.map((playerId) => {
            const isGuest = guestIds.includes(playerId);
            const goals = match!.events.filter((e) => e.playerId === playerId && e.type === 'goal').length;
            const yellow = match!.events.filter((e) => e.playerId === playerId && e.type === 'yellow').length;
            const red = match!.events.filter((e) => e.playerId === playerId && e.type === 'red').length;
            return (
              <div
                key={playerId}
                className="flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
              >
                <span className="min-w-0 flex-1 truncate text-on-surface">{playerName(playerId)}</span>
                {isGuest && (
                  <span className="shrink-0 rounded-full border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary">
                    Jale
                  </span>
                )}
                <div className="flex shrink-0 items-center gap-1.5 text-xs text-on-surface-variant">
                  {goals > 0 && <span>⚽ {goals}</span>}
                  {yellow > 0 && <span>🟨 {yellow}</span>}
                  {red > 0 && <span>🟥 {red}</span>}
                </div>
                {canEdit && (
                  <div className="flex shrink-0 items-center overflow-hidden rounded-lg border border-outline-variant">
                    <button
                      onClick={() => void addEvent(match!.id, team.id, playerId, 'goal')}
                      className="flex h-8 w-9 items-center justify-center text-primary transition hover:bg-primary/10"
                      aria-label="Agregar gol"
                      title="Gol"
                    >
                      <Icon name="sports_soccer" />
                    </button>
                    <button
                      onClick={() => void addEvent(match!.id, team.id, playerId, 'yellow')}
                      className="flex h-8 w-9 items-center justify-center border-l border-outline-variant transition hover:bg-yellow-400/15"
                      aria-label="Agregar amarilla"
                      title="Amarilla"
                    >
                      <span className="h-4 w-3 rounded-sm bg-yellow-400" />
                    </button>
                    <button
                      onClick={() => void addEvent(match!.id, team.id, playerId, 'red')}
                      className="flex h-8 w-9 items-center justify-center border-l border-outline-variant text-secondary-container transition hover:bg-secondary-container/10"
                      aria-label="Agregar roja"
                      title="Roja"
                    >
                      <span className="h-4 w-3 rounded-sm bg-secondary-container" />
                    </button>
                  </div>
                )}
                {canEdit && isGuest && (
                  <button
                    onClick={() => removeGuest(playerId)}
                    className="shrink-0 text-on-surface-variant hover:text-secondary-container"
                    aria-label="Quitar jale"
                    title="Quitar jale"
                  >
                    <Icon name="person_remove" className="text-base" />
                  </button>
                )}
              </div>
            );
          })}
          {rosterIds.length === 0 && <p className="text-xs text-on-surface-variant">Este equipo todavía no tiene plantel cargado.</p>}
        </div>
        {canEdit && (
          <GuestPlayerPicker rosterIds={team.playerIds} guestIds={guestIds} max={MAX_GUEST_PLAYERS_PER_TEAM} onAdd={addGuest} />
        )}
      </div>
    );
  }

  return (
    <Modal open={Boolean(matchId)} onClose={onClose} title="Detalle del partido" width="max-w-4xl">
      <div className="space-y-5">
        {!canEdit && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface-variant">
            <span>Iniciá sesión para modificar el estado, el cronómetro o cargar goles y tarjetas.</span>
            <Button variant="secondary" onClick={() => setLoginOpen(true)}>
              <Icon name="login" /> Iniciar sesión
            </Button>
          </div>
        )}

        <div className="flex justify-center">
          {canEdit ? (
            <div className="inline-flex w-full flex-wrap overflow-hidden rounded-xl border border-outline-variant sm:w-auto">
              {STATUS_OPTIONS.map((status, i) => (
                <button
                  key={status}
                  onClick={() => void updateMatch(match.id, { status })}
                  className={clsx(
                    'flex flex-1 items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wide transition sm:flex-none',
                    i > 0 && 'border-l border-outline-variant',
                    match.status === status
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
                  )}
                >
                  <Icon name={STATUS_ICONS[status]} className="text-sm" />
                  {MATCH_STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          ) : (
            <MatchStatusBadge status={match.status} />
          )}
        </div>

        <div className="rounded-xl border border-outline-variant p-3 sm:p-4">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-6">
            <div className="flex w-full min-w-0 items-center justify-center gap-2 sm:w-auto sm:flex-1 sm:flex-row-reverse sm:justify-end">
              {homeTeam.logoUrl ? (
                <Image src={homeTeam.logoUrl} alt="" width={28} height={28} className="h-7 w-7 shrink-0 rounded-full object-cover" />
              ) : (
                <TeamBadge name={homeTeam.name} color={homeTeam.color} size={28} className="shrink-0" />
              )}
              <p className="min-w-0 truncate text-center font-display text-base text-on-surface sm:text-right sm:text-lg md:text-xl">
                {homeTeam.name}
              </p>
            </div>
            <p className="shrink-0 font-display text-2xl text-on-surface sm:text-4xl">
              {score.home} — {score.away}
            </p>
            <div className="flex w-full min-w-0 items-center justify-center gap-2 sm:w-auto sm:flex-1">
              {awayTeam.logoUrl ? (
                <Image src={awayTeam.logoUrl} alt="" width={28} height={28} className="h-7 w-7 shrink-0 rounded-full object-cover" />
              ) : (
                <TeamBadge name={awayTeam.name} color={awayTeam.color} size={28} className="shrink-0" />
              )}
              <p className="min-w-0 truncate text-center font-display text-base text-on-surface sm:text-left sm:text-lg md:text-xl">
                {awayTeam.name}
              </p>
            </div>
          </div>
          {match.walkover && (
            <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-wide text-secondary-fixed">
              Resultado por reclamo (W.O.)
            </p>
          )}
        </div>

        <div className="rounded-xl border border-outline-variant p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Árbitros</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <RefereeSelect
              label="Principal"
              value={match.refereeId ?? ''}
              onChange={(id) => void updateMatch(match.id, { refereeId: id || undefined })}
              referees={referees}
              readOnly={!canEdit}
            />
            <RefereeSelect
              label="Secundario"
              value={match.assistantRefereeId ?? ''}
              onChange={(id) => void updateMatch(match.id, { assistantRefereeId: id || undefined })}
              referees={referees}
              readOnly={!canEdit}
            />
          </div>
        </div>

        <div className="rounded-xl border border-outline-variant p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Programación</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-on-surface-variant">{match.stage === 'fecha' ? 'N.º de fecha' : 'Ronda'}</label>
              {canEdit ? (
                match.stage === 'fecha' ? (
                  <input
                    type="number"
                    min={1}
                    value={Number(/^Fecha (\d+)$/.exec(match.phase)?.[1] ?? 1)}
                    onChange={(e) => void updateMatch(match.id, { phase: `Fecha ${Math.max(1, Number(e.target.value) || 1)}` })}
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
                  />
                ) : (
                  <select
                    value={match.phase}
                    onChange={(e) => void updateMatch(match.id, { phase: e.target.value })}
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
                  >
                    {KNOCKOUT_ROUND_PRESETS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                )
              ) : (
                <p className="text-sm font-medium text-on-surface">{match.phase}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs text-on-surface-variant">Fecha y hora</label>
              {canEdit ? (
                <input
                  type="datetime-local"
                  value={match.scheduledAt ?? ''}
                  onChange={(e) => void updateMatch(match.id, { scheduledAt: e.target.value || undefined })}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
                />
              ) : (
                <p className="text-sm font-medium text-on-surface">{formatMatchDateTime(match.scheduledAt) ?? 'Sin definir'}</p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-outline-variant p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
              <Icon name="gavel" className="text-sm" /> Resultado por reclamo (W.O.)
            </p>
            {canEdit && (
              <label className="flex shrink-0 items-center gap-2 text-xs text-on-surface-variant">
                <input
                  type="checkbox"
                  checked={Boolean(match.walkover)}
                  onChange={(e) =>
                    void updateMatch(
                      match.id,
                      e.target.checked
                        ? { walkover: { winnerTeamId: homeTeam.id, winnerScore: 3, loserScore: 0 }, status: 'finished' }
                        : { walkover: undefined },
                    )
                  }
                  className="h-4 w-4 accent-primary"
                />
                Activar
              </label>
            )}
          </div>

          {match.walkover ? (
            canEdit ? (
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-on-surface-variant">Equipo ganador</label>
                  <select
                    value={match.walkover.winnerTeamId}
                    onChange={(e) => void updateMatch(match.id, { walkover: { ...match.walkover!, winnerTeamId: e.target.value } })}
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
                  >
                    <option value={homeTeam.id}>{homeTeam.name}</option>
                    <option value={awayTeam.id}>{awayTeam.name}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-on-surface-variant">Marcador ganador</label>
                  <input
                    type="number"
                    min={0}
                    value={match.walkover.winnerScore}
                    onChange={(e) =>
                      void updateMatch(match.id, {
                        walkover: { ...match.walkover!, winnerScore: Math.max(0, Number(e.target.value) || 0) },
                      })
                    }
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-on-surface-variant">Marcador perdedor</label>
                  <input
                    type="number"
                    min={0}
                    value={match.walkover.loserScore}
                    onChange={(e) =>
                      void updateMatch(match.id, {
                        walkover: { ...match.walkover!, loserScore: Math.max(0, Number(e.target.value) || 0) },
                      })
                    }
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm text-on-surface">
                {(match.walkover.winnerTeamId === homeTeam.id ? homeTeam : awayTeam).name} ganó por reclamo {match.walkover.winnerScore}-
                {match.walkover.loserScore}.
              </p>
            )
          ) : (
            <p className="text-xs text-on-surface-variant">
              {canEdit ? 'Activá esto si el partido se definió por reclamo/W.O., sin jugarse.' : 'Sin reclamo cargado.'}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
              <p className="font-label text-3xl text-on-surface">{formatClock(clockMs)}</p>
              {canEdit &&
                (match.status === 'live' ? (
                  <div className="flex flex-wrap justify-center gap-2">
                    {match.clockStatus === 'running' ? (
                      <Button variant="secondary" onClick={() => void pauseClock(match.id)}>
                        <Icon name="pause" /> Pausar
                      </Button>
                    ) : (
                      <Button onClick={() => void startClock(match.id)}>
                        <Icon name="play_arrow" /> {match.clockStatus === 'paused' ? 'Reanudar' : 'Iniciar'}
                      </Button>
                    )}
                    <Button variant="ghost" onClick={() => void resetClock(match.id)}>
                      <Icon name="restart_alt" /> Reiniciar
                    </Button>
                  </div>
                ) : (
                  <p className="text-center text-xs text-on-surface-variant">Poné el partido &quot;En vivo&quot; para controlar el cronómetro.</p>
                ))}
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="secondary" onClick={() => window.open(`/overlay/${match.id}`, '_blank', 'noopener')}>
                <Icon name="live_tv" /> Abrir overlay
              </Button>
              <Button variant="ghost" onClick={() => void copyOverlayUrl()}>
                <Icon name="link" /> {overlayCopied ? 'Copiado' : 'Copiar URL'}
              </Button>
            </div>
          </div>
          <p className="mt-3 border-t border-outline-variant pt-2 text-center text-[11px] text-on-surface-variant">
            Agregá esa URL en OBS como Browser Source (1920×1080, sin tildar &quot;Shutdown source when not visible&quot;) para
            transmitir marcador y tiempo en vivo.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row">
          {renderRoster(homeTeam)}
          {renderRoster(awayTeam)}
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-on-surface">Jugadas del partido</p>
          <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-outline-variant p-2">
            {feed.length === 0 && <p className="text-xs text-on-surface-variant">Todavía no hay jugadas.</p>}
            {feed.map((event) => (
              <div key={event.id} className="flex items-center justify-between gap-2 text-sm text-on-surface">
                <span>{eventLabel(event, playerName(event.playerId))}</span>
                {canEdit && (
                  <button
                    onClick={() => void removeEvent(match.id, event.id)}
                    className="text-on-surface-variant hover:text-secondary-container"
                    aria-label="Quitar jugada"
                  >
                    <Icon name="close" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-outline-variant pt-4">
          {canEdit ? (
            <Button
              variant="ghost"
              onClick={() => {
                if (confirm('¿Eliminar este partido? Esta acción no se puede deshacer.')) {
                  void deleteMatch(match.id);
                  onClose();
                }
              }}
              className="text-secondary-container hover:bg-secondary-container/10"
            >
              <Icon name="delete" /> Eliminar partido
            </Button>
          ) : (
            <span />
          )}
          <Button variant="ghost" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </Modal>
  );
}
