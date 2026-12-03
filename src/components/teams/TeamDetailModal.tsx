'use client';

import Image from 'next/image';
import { useMemo } from 'react';
import { Icon } from '../common/Icon';
import { Modal } from '../common/Modal';
import { TeamBadge } from '../common/TeamBadge';
import { cardTally, topScorers, type Match, type Player, type TournamentTeam } from '../../types';

interface Props {
  team: TournamentTeam | null;
  players: Player[];
  matches: Match[];
  onClose: () => void;
}

export function TeamDetailModal({ team, players, matches, onClose }: Props) {
  const scorers = useMemo(() => topScorers(matches), [matches]);
  const cards = useMemo(() => cardTally(matches), [matches]);

  if (!team) return null;

  const roster = team.playerIds
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p))
    .sort((a, b) => a.fullName.localeCompare(b.fullName));

  return (
    <Modal open={Boolean(team)} onClose={onClose} title="Plantel del equipo" width="max-w-2xl">
      <div className="space-y-5">
        <div className="flex items-center gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          {team.logoUrl ? (
            <Image src={team.logoUrl} alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-full object-cover" />
          ) : (
            <TeamBadge name={team.name} color={team.color} size={56} circle />
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-xl text-on-surface">{team.name}</p>
            <p className="text-xs text-on-surface-variant">{roster.length} jugadores en el plantel</p>
          </div>
        </div>

        <div className="space-y-2">
          {roster.length === 0 && (
            <p className="rounded-xl border border-outline-variant p-4 text-center text-sm text-on-surface-variant">
              Este equipo todavía no tiene plantel cargado.
            </p>
          )}
          {roster.map((p) => {
            const goals = scorers.find((s) => s.playerId === p.id)?.count ?? 0;
            const tally = cards.find((c) => c.playerId === p.id);
            const yellow = tally?.yellow ?? 0;
            const red = tally?.red ?? 0;
            return (
              <div
                key={p.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-outline-variant bg-surface-container-high text-on-surface-variant">
                  {p.photoUrl ? <img src={p.photoUrl} alt="" className="h-full w-full object-cover" /> : <Icon name="person" />}
                </div>
                <p className="min-w-0 flex-1 truncate text-sm font-medium text-on-surface">{p.fullName}</p>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="flex items-center gap-1 rounded-full border border-outline-variant px-2 py-0.5 text-xs text-on-surface-variant">
                    <Icon name="sports_soccer" className="text-sm" /> {goals}
                  </span>
                  {yellow > 0 && (
                    <span className="flex items-center gap-1 rounded-full border border-outline-variant px-2 py-0.5 text-xs text-on-surface-variant">
                      <span className="h-3 w-2.5 rounded-sm bg-yellow-400" /> {yellow}
                    </span>
                  )}
                  {red > 0 && (
                    <span className="flex items-center gap-1 rounded-full border border-secondary-container/30 bg-secondary-container/10 px-2 py-0.5 text-xs text-secondary-fixed">
                      <span className="h-3 w-2.5 rounded-sm bg-secondary-container" /> {red}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
