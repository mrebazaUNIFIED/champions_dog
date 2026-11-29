'use client';

import { useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { usePlayersStore } from '../store/usePlayersStore';
import { useRefereesStore } from '../store/useRefereesStore';

/** Carga jugadores, árbitros y la sesión de usuario una sola vez al montar la app.
 * Devuelve si ya terminó, para mostrar el estado de carga inicial en AppShell. */
export function useBootstrap() {
  const loadPlayers = usePlayersStore((s) => s.load);
  const playersLoaded = usePlayersStore((s) => s.loaded);

  const loadReferees = useRefereesStore((s) => s.load);
  const refereesLoaded = useRefereesStore((s) => s.loaded);

  const loadAuth = useAuthStore((s) => s.load);
  const authLoaded = useAuthStore((s) => s.loaded);

  useEffect(() => {
    if (!playersLoaded) void loadPlayers();
  }, [playersLoaded, loadPlayers]);

  useEffect(() => {
    if (!refereesLoaded) void loadReferees();
  }, [refereesLoaded, loadReferees]);

  useEffect(() => {
    if (!authLoaded) void loadAuth();
  }, [authLoaded, loadAuth]);

  return { ready: playersLoaded && refereesLoaded && authLoaded };
}
