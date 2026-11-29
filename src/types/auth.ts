export type AppUserId = 'marco' | 'luis' | 'fransua';

export interface AppUser {
  id: AppUserId;
  name: string;
  nickname: string;
  updatedAt: string;
}

/** Los 3 usuarios del torneo. El nick es editable desde Configuración y funciona como
 * login simple (no es autenticación real, solo evita que cualquiera toque resultados). */
export const DEFAULT_USERS: AppUser[] = [
  { id: 'marco', name: 'Marco', nickname: 'marco-pl', updatedAt: '2026-01-01T00:00:00.000Z' },
  { id: 'luis', name: 'Luis', nickname: 'luis-pl', updatedAt: '2026-01-01T00:00:00.000Z' },
  { id: 'fransua', name: 'Fransua', nickname: 'fransua-pl', updatedAt: '2026-01-01T00:00:00.000Z' },
];
