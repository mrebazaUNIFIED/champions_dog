import { create } from 'zustand';
import { repository } from '../lib/data';
import { DEFAULT_USERS, type AppUser, type AppUserId } from '../types';

const SESSION_KEY = 'pdl.session.userId';

function readSession(): AppUserId | null {
  try {
    return (localStorage.getItem(SESSION_KEY) as AppUserId | null) ?? null;
  } catch {
    return null;
  }
}

function writeSession(id: AppUserId | null) {
  try {
    if (id) localStorage.setItem(SESSION_KEY, id);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // localStorage no disponible (ej. navegación privada): la sesión no persiste entre recargas.
  }
}

interface AuthState {
  users: AppUser[];
  loading: boolean;
  loaded: boolean;
  currentUserId: AppUserId | null;
  load: () => Promise<void>;
  updateNickname: (id: AppUserId, nickname: string) => Promise<void>;
  login: (id: AppUserId, nickname: string) => boolean;
  logout: () => void;
}

// El estado inicial arranca deslogueado (igual en server y en cliente antes de montar)
// y recién en `load()` se restaura la sesión guardada, para no pisar la hidratación de Next.
export const useAuthStore = create<AuthState>((set, get) => ({
  users: DEFAULT_USERS,
  loading: false,
  loaded: false,
  currentUserId: null,

  load: async () => {
    set({ loading: true });
    const users = await repository.listUsers();
    set({
      users: users.length > 0 ? users : DEFAULT_USERS,
      currentUserId: readSession(),
      loading: false,
      loaded: true,
    });
  },

  updateNickname: async (id, nickname) => {
    const updated = get().users.map((u) => (u.id === id ? { ...u, nickname, updatedAt: new Date().toISOString() } : u));
    await repository.saveUsers(updated);
    set({ users: updated });
  },

  login: (id, nickname) => {
    const user = get().users.find((u) => u.id === id);
    if (!user || user.nickname.trim().toLowerCase() !== nickname.trim().toLowerCase()) return false;
    writeSession(id);
    set({ currentUserId: id });
    return true;
  },

  logout: () => {
    writeSession(null);
    set({ currentUserId: null });
  },
}));

export function useCurrentUser(): AppUser | null {
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const users = useAuthStore((s) => s.users);
  return users.find((u) => u.id === currentUserId) ?? null;
}
