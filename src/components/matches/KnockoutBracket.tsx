'use client';

import Image from 'next/image';
import { Icon } from '../common/Icon';
import { MatchStatusBadge, WalkoverBadge } from '../common/Badges';
import { TeamBadge } from '../common/TeamBadge';
import { matchScore, type Match, type TournamentTeam } from '../../types';

interface Props {
  matches: Match[];
  teams: TournamentTeam[];
  onSelect: (matchId: string) => void;
  /** Si se pasa, los casilleros vacíos ("Por definir") se pueden tocar para crear ese
   * partido ya con la ronda precargada. Se omite para usuarios sin sesión. */
  onCreate?: (round: string) => void;
}

/** Diagrama de llave: siempre muestra 2 semifinales conectadas por líneas a una Final,
 * con casilleros "por definir" si todavía no se cargó el partido. El tercer puesto (si
 * existe) va aparte, debajo. En mobile se apilan sin líneas (las líneas no se adaptan bien
 * a columna única). */
export function KnockoutBracket({ matches, teams, onSelect, onCreate }: Props) {
  function team(id: string) {
    return teams.find((t) => t.id === id);
  }

  // Sin hora cargada quedan al final; el resto por hora de juego.
  const sorted = [...matches].sort((a, b) => {
    if (!a.scheduledAt && !b.scheduledAt) return 0;
    if (!a.scheduledAt) return 1;
    if (!b.scheduledAt) return -1;
    return a.scheduledAt.localeCompare(b.scheduledAt);
  });

  const semifinals = sorted.filter((m) => m.phase === 'Semifinal').slice(0, 2);
  const finalMatch = sorted.find((m) => m.phase === 'Final') ?? null;
  const thirdPlace = sorted.filter((m) => m.phase === 'Tercer puesto');

  function Slot({ m, placeholder, round, highlight }: { m: Match | null; placeholder: string; round: string; highlight?: boolean }) {
    if (!m) {
      if (onCreate) {
        return (
          <button
            onClick={() => onCreate(round)}
            className="flex w-56 shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-primary/40 bg-surface-container-lowest/60 px-3 py-6 text-center transition hover:border-primary hover:bg-primary/5"
          >
            <Icon name="add_circle" className="text-xl text-primary" />
            <span className="text-xs font-medium text-primary">Agregar {round.toLowerCase()}</span>
          </button>
        );
      }
      return (
        <div className="flex w-56 shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest/60 px-3 py-6 text-center">
          <Icon name="help_outline" className="text-xl text-on-surface-variant" />
          <span className="text-xs text-on-surface-variant">{placeholder}</span>
        </div>
      );
    }

    const score = matchScore(m);
    const home = team(m.homeTeamId);
    const away = team(m.awayTeamId);

    return (
      <button
        onClick={() => onSelect(m.id)}
        className={`pitch-card w-56 shrink-0 border-l-4 p-3 text-left transition hover:border-primary/60 ${
          highlight ? 'border-l-primary bg-primary/5' : 'border-l-primary/60'
        }`}
      >
        <div className="mb-2 flex flex-wrap justify-center gap-1.5">
          <MatchStatusBadge status={m.status} />
          {m.walkover && <WalkoverBadge />}
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {home ? (
              home.logoUrl ? (
                <Image src={home.logoUrl} alt="" width={24} height={24} className="h-6 w-6 shrink-0 rounded-full object-cover" />
              ) : (
                <TeamBadge name={home.name} color={home.color} size={24} />
              )
            ) : (
              <Icon name="shield" className="text-on-surface-variant" />
            )}
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-on-surface">{home?.name ?? '—'}</span>
            <span className="font-display text-base text-on-surface">{score.home}</span>
          </div>
          <div className="flex items-center gap-2">
            {away ? (
              away.logoUrl ? (
                <Image src={away.logoUrl} alt="" width={24} height={24} className="h-6 w-6 shrink-0 rounded-full object-cover" />
              ) : (
                <TeamBadge name={away.name} color={away.color} size={24} />
              )
            ) : (
              <Icon name="shield" className="text-on-surface-variant" />
            )}
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-on-surface">{away?.name ?? '—'}</span>
            <span className="font-display text-base text-on-surface">{score.away}</span>
          </div>
        </div>
      </button>
    );
  }

  return (
    <div className="space-y-10">
      {/* Escritorio: las 2 semis convergen por líneas verdes a la Final */}
      <div className="hidden items-stretch justify-center lg:flex">
        <div className="flex flex-col justify-between gap-10">
          <div className="flex flex-col items-center gap-2">
            <p className="font-label text-xs uppercase tracking-wide text-on-surface-variant">Semifinal 1</p>
            <Slot m={semifinals[0] ?? null} placeholder="Por definir" round="Semifinal" />
          </div>
          <div className="flex flex-col items-center gap-2">
            <p className="font-label text-xs uppercase tracking-wide text-on-surface-variant">Semifinal 2</p>
            <Slot m={semifinals[1] ?? null} placeholder="Por definir" round="Semifinal" />
          </div>
        </div>

        <div className="flex w-12 flex-col justify-between">
          <div className="flex-1 rounded-br-2xl border-b-2 border-r-2 border-primary/50" />
          <div className="flex-1 rounded-tr-2xl border-r-2 border-t-2 border-primary/50" />
        </div>

        <div className="flex flex-col items-center justify-center gap-2">
          <p className="font-label text-xs uppercase tracking-wide text-primary">Final</p>
          <Slot m={finalMatch} placeholder="Por definir" round="Final" highlight />
        </div>
      </div>

      {/* Mobile/tablet: apilado sin líneas */}
      <div className="flex flex-col items-center gap-4 lg:hidden">
        <div className="flex flex-col items-center gap-2">
          <p className="font-label text-xs uppercase tracking-wide text-on-surface-variant">Semifinal 1</p>
          <Slot m={semifinals[0] ?? null} placeholder="Por definir" round="Semifinal" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <p className="font-label text-xs uppercase tracking-wide text-on-surface-variant">Semifinal 2</p>
          <Slot m={semifinals[1] ?? null} placeholder="Por definir" round="Semifinal" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <p className="font-label text-xs uppercase tracking-wide text-primary">Final</p>
          <Slot m={finalMatch} placeholder="Por definir" round="Final" highlight />
        </div>
      </div>

      {thirdPlace.length > 0 ? (
        <div className="flex flex-col items-center gap-3 border-t border-dashed border-outline-variant pt-6">
          <p className="font-label text-xs uppercase tracking-wide text-on-surface-variant">Tercer puesto</p>
          <div className="flex flex-wrap justify-center gap-4">
            {thirdPlace.map((m) => (
              <Slot key={m.id} m={m} placeholder="Por definir" round="Tercer puesto" />
            ))}
          </div>
        </div>
      ) : (
        onCreate && (
          <div className="flex flex-col items-center gap-3 border-t border-dashed border-outline-variant pt-6">
            <p className="font-label text-xs uppercase tracking-wide text-on-surface-variant">Tercer puesto</p>
            <Slot m={null} placeholder="Por definir" round="Tercer puesto" />
          </div>
        )
      )}
    </div>
  );
}
