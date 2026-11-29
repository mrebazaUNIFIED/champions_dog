import { v4 as uuid } from 'uuid';
import { create } from 'zustand';
import { repository } from '../lib/data';
import type { Referee } from '../types';

export type RefereeInput = Omit<Referee, 'id' | 'createdAt' | 'updatedAt'>;

interface RefereesState {
  referees: Referee[];
  loading: boolean;
  loaded: boolean;
  load: () => Promise<void>;
  addReferee: (input: RefereeInput) => Promise<Referee>;
  updateReferee: (id: string, patch: Partial<RefereeInput>) => Promise<void>;
  deleteReferee: (id: string) => Promise<void>;
}

export const useRefereesStore = create<RefereesState>((set, get) => ({
  referees: [],
  loading: false,
  loaded: false,

  load: async () => {
    set({ loading: true });
    const referees = await repository.listReferees();
    set({ referees, loading: false, loaded: true });
  },

  addReferee: async (input) => {
    const now = new Date().toISOString();
    const referee: Referee = { ...input, id: uuid(), createdAt: now, updatedAt: now };
    await repository.upsertReferee(referee);
    set({ referees: [...get().referees, referee] });
    return referee;
  },

  updateReferee: async (id, patch) => {
    const existing = get().referees.find((r) => r.id === id);
    if (!existing) return;
    const updated: Referee = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    await repository.upsertReferee(updated);
    set({ referees: get().referees.map((r) => (r.id === id ? updated : r)) });
  },

  deleteReferee: async (id) => {
    await repository.deleteReferee(id);
    set({ referees: get().referees.filter((r) => r.id !== id) });
  },
}));
