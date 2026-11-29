'use client';

import { useState } from 'react';
import { Icon } from '../common/Icon';
import { useRefereesStore } from '../../store/useRefereesStore';
import type { Referee } from '../../types';

interface Props {
  label: string;
  value: string;
  onChange: (id: string) => void;
  referees: Referee[];
  readOnly?: boolean;
}

/** Select de árbitro con alta rápida in-line: Marco, Luis y Fransua (los únicos que pueden
 * loguearse) pueden cargar un árbitro nuevo acá mismo, sin ir a Configuración. */
export function RefereeSelect({ label, value, onChange, referees, readOnly }: Props) {
  const addReferee = useRefereesStore((s) => s.addReferee);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  if (readOnly) {
    return (
      <div>
        <label className="mb-1 block text-xs text-on-surface-variant">{label}</label>
        <p className="text-sm font-medium text-on-surface">{referees.find((r) => r.id === value)?.name ?? 'Sin asignar'}</p>
      </div>
    );
  }

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      const referee = await addReferee({ name: trimmed });
      onChange(referee.id);
      setName('');
      setAdding(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <label className="mb-1 block text-xs text-on-surface-variant">{label}</label>
      <div className="space-y-1.5">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
        >
          <option value="">Sin asignar</option>
          {referees.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>

        {adding ? (
          <div className="flex items-center gap-1.5">
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleCreate();
                }
              }}
              placeholder="Nombre del árbitro"
              className="flex-1 rounded-lg border border-outline-variant bg-surface-container-low px-2 py-1.5 text-xs text-on-surface outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={() => void handleCreate()}
              disabled={saving || !name.trim()}
              className="text-primary hover:text-primary-fixed disabled:opacity-40"
              aria-label="Guardar árbitro"
            >
              <Icon name="check" className="text-base" />
            </button>
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setName('');
              }}
              className="text-on-surface-variant hover:text-on-surface"
              aria-label="Cancelar"
            >
              <Icon name="close" className="text-base" />
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setAdding(true)} className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
            <Icon name="add" className="text-sm" /> Nuevo árbitro
          </button>
        )}
      </div>
    </div>
  );
}
