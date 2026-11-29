'use client';

import { useEffect, useState } from 'react';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { PasswordInput } from '../common/PasswordInput';
import { useAuthStore } from '../../store/useAuthStore';
import type { AppUserId } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function LoginModal({ open, onClose }: Props) {
  const users = useAuthStore((s) => s.users);
  const login = useAuthStore((s) => s.login);
  const [userId, setUserId] = useState<AppUserId | null>(null);
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setUserId(users[0]?.id ?? null);
      setNickname('');
      setError(null);
    }
  }, [open, users]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    const ok = login(userId, nickname);
    if (!ok) {
      setError('Contraseña incorrecta.');
      return;
    }
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Iniciar sesión" width="max-w-sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm text-on-surface-variant">Usuario</label>
          <div className="grid grid-cols-3 gap-2">
            {users.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUserId(u.id)}
                className={`rounded-lg border px-2 py-2 text-sm font-medium transition ${
                  userId === u.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-outline-variant text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                {u.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm text-on-surface-variant">Contraseña</label>
          <PasswordInput
            autoFocus
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value);
              setError(null);
            }}
            placeholder="Tu contraseña"
          />
        </div>

        {error && <p className="text-sm text-secondary-container">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={!userId || !nickname}>
            Entrar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
