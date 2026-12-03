'use client';

import { useEffect, useState } from 'react';
import { Icon } from '../../components/common/Icon';
import { Button } from '../../components/common/Button';
import { Card, CardTitle } from '../../components/common/Card';
import { DogLoader } from '../../components/common/DogLoader';
import { PasswordInput } from '../../components/common/PasswordInput';
import { Skeleton } from '../../components/common/Skeleton';
import { LoginModal } from '../../components/auth/LoginModal';
import { isSupabaseConfigured } from '../../lib/supabase/client';
import { uploadTournamentBanner } from '../../lib/supabase/storage';
import { useAuthStore, useCurrentUser } from '../../store/useAuthStore';
import { useRefereesStore } from '../../store/useRefereesStore';
import { useTournamentInfoStore } from '../../store/useTournamentInfoStore';
import { TOURNAMENT_STATUS_LABELS, type AppUserId, type TournamentStatus } from '../../types';

export default function ConfiguracionPage() {
  const currentUser = useCurrentUser();
  const [loginOpen, setLoginOpen] = useState(false);

  const tournamentInfo = useTournamentInfoStore((s) => s.info);
  const tournamentInfoLoaded = useTournamentInfoStore((s) => s.loaded);
  const loadTournamentInfo = useTournamentInfoStore((s) => s.load);
  const saveTournamentInfo = useTournamentInfoStore((s) => s.save);

  const [tournamentForm, setTournamentForm] = useState(tournamentInfo);
  const [tournamentSaved, setTournamentSaved] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const users = useAuthStore((s) => s.users);
  const updateNickname = useAuthStore((s) => s.updateNickname);
  const [nicknameForm, setNicknameForm] = useState<Record<string, string>>({});
  const [savedUserId, setSavedUserId] = useState<string | null>(null);

  const referees = useRefereesStore((s) => s.referees);
  const addReferee = useRefereesStore((s) => s.addReferee);
  const deleteReferee = useRefereesStore((s) => s.deleteReferee);
  const [refName, setRefName] = useState('');
  const [refPhone, setRefPhone] = useState('');
  const [refSaving, setRefSaving] = useState(false);

  useEffect(() => {
    if (!tournamentInfoLoaded) void loadTournamentInfo();
  }, [tournamentInfoLoaded, loadTournamentInfo]);

  useEffect(() => {
    setTournamentForm(tournamentInfo);
  }, [tournamentInfo]);

  useEffect(() => {
    setNicknameForm(Object.fromEntries(users.map((u) => [u.id, u.nickname])));
  }, [users]);

  async function handleSaveNickname(id: AppUserId) {
    await updateNickname(id, nicknameForm[id] ?? '');
    setSavedUserId(id);
    setTimeout(() => setSavedUserId(null), 2000);
  }

  async function handleAddReferee(e: React.FormEvent) {
    e.preventDefault();
    if (!refName.trim()) return;
    setRefSaving(true);
    try {
      await addReferee({ name: refName.trim(), phone: refPhone.trim() || undefined });
      setRefName('');
      setRefPhone('');
    } finally {
      setRefSaving(false);
    }
  }

  async function handleSaveTournament() {
    await saveTournamentInfo(tournamentForm);
    setTournamentSaved(true);
    setTimeout(() => setTournamentSaved(false), 2500);
  }

  async function handleBanner(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerError(null);

    if (isSupabaseConfigured) {
      setUploadingBanner(true);
      try {
        const url = await uploadTournamentBanner(file);
        setTournamentForm((f) => ({ ...f, bannerUrl: url }));
      } catch (err) {
        setBannerError(err instanceof Error ? err.message : 'No se pudo subir el banner.');
      } finally {
        setUploadingBanner(false);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setTournamentForm((f) => ({ ...f, bannerUrl: reader.result as string }));
    reader.readAsDataURL(file);
  }

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <Icon name="lock" className="text-4xl text-on-surface-variant" />
        <div>
          <h2 className="font-display text-xl font-bold text-on-surface">Acceso restringido</h2>
          <p className="mt-1 text-sm text-on-surface-variant">Iniciá sesión con tu contraseña para ver la configuración.</p>
        </div>
        <Button onClick={() => setLoginOpen(true)}>
          <Icon name="login" /> Iniciar sesión
        </Button>
        <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-on-surface">Configuración general</h2>
        <p className="text-sm text-on-surface-variant">Datos del torneo y estado de persistencia.</p>
      </div>

      <Card>
        <CardTitle>Información del torneo</CardTitle>
        <p className="mt-1 text-sm text-on-surface-variant">Se muestra en el Inicio: nombre, período, estado, organizador y banner.</p>

        {!tournamentInfoLoaded ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-28 shrink-0" />
              <Skeleton className="h-8 w-40" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-16 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-outline-variant bg-surface-container text-on-surface-variant">
                {uploadingBanner ? (
                  <DogLoader size={28} />
                ) : tournamentForm.bannerUrl ? (
                  <img src={tournamentForm.bannerUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-xs">Sin banner</span>
                )}
              </div>
              <label className="text-sm">
                <span className="mb-1 block text-on-surface-variant">Banner (opcional)</span>
                <input type="file" accept="image/*" onChange={handleBanner} disabled={uploadingBanner} className="text-xs text-on-surface-variant" />
                {bannerError && <p className="mt-1 text-xs text-secondary-container">{bannerError}</p>}
              </label>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm text-on-surface-variant">Nombre del torneo</label>
                <input
                  value={tournamentForm.name}
                  onChange={(e) => setTournamentForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface outline-none focus:border-primary-container"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-on-surface-variant">Organizador</label>
                <input
                  value={tournamentForm.organizer ?? ''}
                  onChange={(e) => setTournamentForm((f) => ({ ...f, organizer: e.target.value }))}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface outline-none focus:border-primary-container"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-on-surface-variant">Inicio</label>
                <input
                  type="date"
                  value={tournamentForm.periodStart ?? ''}
                  onChange={(e) => setTournamentForm((f) => ({ ...f, periodStart: e.target.value }))}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface outline-none focus:border-primary-container"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-on-surface-variant">Fin</label>
                <input
                  type="date"
                  value={tournamentForm.periodEnd ?? ''}
                  onChange={(e) => setTournamentForm((f) => ({ ...f, periodEnd: e.target.value }))}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface outline-none focus:border-primary-container"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-on-surface-variant">Estado</label>
                <select
                  value={tournamentForm.status}
                  onChange={(e) => setTournamentForm((f) => ({ ...f, status: e.target.value as TournamentStatus }))}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-on-surface outline-none focus:border-primary-container"
                >
                  {Object.entries(TOURNAMENT_STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button onClick={handleSaveTournament} disabled={uploadingBanner}>
                {tournamentSaved ? <Icon name="check_circle" /> : <Icon name="save" />}{' '}
                {tournamentSaved ? 'Guardado' : 'Guardar información del torneo'}
              </Button>
            </div>
          </>
        )}
      </Card>

      <Card>
        <CardTitle>Usuarios</CardTitle>
        <p className="mt-1 text-sm text-on-surface-variant">
          Marco, Luis y Fransua pueden loguearse con su contraseña para modificar resultados y cargar partidos. Cambiá la contraseña de cada uno acá.
        </p>
        <div className="mt-4 space-y-3">
          {users.map((u) => (
            <div key={u.id} className="flex flex-col gap-2 rounded-lg border border-outline-variant p-3 sm:flex-row sm:items-center">
              <span className="w-24 shrink-0 font-medium text-on-surface">{u.name}</span>
              <PasswordInput
                wrapperClassName="flex-1"
                className="text-sm"
                value={nicknameForm[u.id] ?? ''}
                onChange={(e) => setNicknameForm((f) => ({ ...f, [u.id]: e.target.value }))}
                placeholder="Contraseña"
              />
              <Button variant="secondary" onClick={() => handleSaveNickname(u.id)}>
                {savedUserId === u.id ? <Icon name="check_circle" /> : <Icon name="save" />} {savedUserId === u.id ? 'Guardado' : 'Guardar'}
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardTitle>Árbitros</CardTitle>
        <p className="mt-1 text-sm text-on-surface-variant">Se asignan como principal y secundario al crear o editar un partido.</p>

        <form onSubmit={handleAddReferee} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            value={refName}
            onChange={(e) => setRefName(e.target.value)}
            placeholder="Nombre"
            className="flex-1 rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
          />
          <input
            value={refPhone}
            onChange={(e) => setRefPhone(e.target.value)}
            placeholder="Teléfono (opcional)"
            className="flex-1 rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
          />
          <Button type="submit" disabled={refSaving || !refName.trim()}>
            <Icon name="add" /> Agregar
          </Button>
        </form>

        <div className="mt-4 divide-y divide-outline-variant">
          {referees.length === 0 && <p className="py-3 text-sm text-on-surface-variant">Todavía no hay árbitros cargados.</p>}
          {referees.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-2 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-on-surface">{r.name}</p>
                {r.phone && <p className="truncate text-xs text-on-surface-variant">{r.phone}</p>}
              </div>
              <button
                onClick={() => void deleteReferee(r.id)}
                className="shrink-0 text-on-surface-variant hover:text-secondary-container"
                aria-label={`Eliminar a ${r.name}`}
              >
                <Icon name="delete" />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
