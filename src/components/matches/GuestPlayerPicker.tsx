'use client';

import { useState } from 'react';
import { Icon } from '../common/Icon';
import { usePlayersStore } from '../../store/usePlayersStore';
import { useTeamsStore } from '../../store/useTeamsStore';

interface Props {
  /** Jugadores ya en el plantel propio del equipo (no pueden ser "jale" de sí mismos). */
  rosterIds: string[];
  /** Jales ya cargados para este equipo en este partido. */
  guestIds: string[];
  max: number;
  onAdd: (playerId: string) => void;
}

/** Alta de un jugador "jale" (prestado de otro equipo, o invitado nuevo) para un equipo en
 * un partido puntual — hasta `max` por equipo. */
export function GuestPlayerPicker({ rosterIds, guestIds, max, onAdd }: Props) {
  const players = usePlayersStore((s) => s.players);
  const addPlayer = usePlayersStore((s) => s.addPlayer);
  const teams = useTeamsStore((s) => s.teams);
  const [mode, setMode] = useState<'closed' | 'pick' | 'create'>('closed');
  const [selectedId, setSelectedId] = useState('');
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  if (guestIds.length >= max) return null;

  const candidates = players.filter((p) => !rosterIds.includes(p.id) && !guestIds.includes(p.id));

  function teamNameOf(playerId: string) {
    return teams.find((t) => t.playerIds.includes(playerId))?.name;
  }

  async function handleCreate() {
    const fullName = newName.trim();
    if (!fullName) return;
    setSaving(true);
    try {
      const player = await addPlayer({
        fullName,
        primaryPosition: 'mediocampista',
        secondaryPositions: [],
        level: 3,
        available: true,
      });
      onAdd(player.id);
      setNewName('');
      setMode('closed');
    } finally {
      setSaving(false);
    }
  }

  if (mode === 'closed') {
    return (
      <button type="button" onClick={() => setMode('pick')} className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
        <Icon name="swap_horiz" className="text-sm" /> Agregar jale
      </button>
    );
  }

  return (
    <div className="space-y-1.5 rounded-lg border border-dashed border-outline-variant p-2">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">Nuevo jale</p>
        <button type="button" onClick={() => setMode('closed')} className="text-on-surface-variant hover:text-on-surface" aria-label="Cancelar">
          <Icon name="close" className="text-sm" />
        </button>
      </div>

      {mode === 'pick' ? (
        <>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-2 py-1.5 text-xs text-on-surface outline-none focus:border-primary"
          >
            <option value="">Elegir jugador…</option>
            {candidates.map((p) => {
              const teamName = teamNameOf(p.id);
              return (
                <option key={p.id} value={p.id}>
                  {p.fullName}
                  {teamName ? ` (${teamName})` : ''}
                </option>
              );
            })}
          </select>
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={() => setMode('create')} className="text-[11px] text-primary hover:underline">
              + crear jugador nuevo
            </button>
            <button
              type="button"
              disabled={!selectedId}
              onClick={() => {
                onAdd(selectedId);
                setSelectedId('');
                setMode('closed');
              }}
              className="rounded-lg bg-primary px-2 py-1 text-[11px] font-semibold text-on-primary disabled:opacity-40"
            >
              Agregar
            </button>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-1.5">
          <input
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleCreate();
              }
            }}
            placeholder="Nombre del jale"
            className="flex-1 rounded-lg border border-outline-variant bg-surface-container-low px-2 py-1.5 text-xs text-on-surface outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={() => void handleCreate()}
            disabled={saving || !newName.trim()}
            className="text-primary hover:text-primary-fixed disabled:opacity-40"
            aria-label="Guardar jale"
          >
            <Icon name="check" className="text-base" />
          </button>
        </div>
      )}
    </div>
  );
}
