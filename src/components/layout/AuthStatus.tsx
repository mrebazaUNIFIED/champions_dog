'use client';

import { useState } from 'react';
import { Icon } from '../common/Icon';
import { LoginModal } from '../auth/LoginModal';
import { useAuthStore, useCurrentUser } from '../../store/useAuthStore';

/** Estado de sesión + botón de login/logout. Se usa en el Sidebar (fondo verde) y en el
 * menú desplegable mobile del Header (fondo blanco), por eso el prop `variant`. */
export function AuthStatus({ variant }: { variant: 'sidebar' | 'menu' }) {
  const currentUser = useCurrentUser();
  const logout = useAuthStore((s) => s.logout);
  const [loginOpen, setLoginOpen] = useState(false);

  const sidebar = variant === 'sidebar';

  return (
    <>
      <div
        className={
          sidebar
            ? 'flex shrink-0 items-center gap-3 border-t border-white/15 px-6 py-4'
            : 'flex shrink-0 items-center gap-3 border-t border-outline-variant px-margin py-space-sm'
        }
      >
        <div
          className={
            sidebar
              ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white'
              : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary'
          }
        >
          <Icon name={currentUser ? 'person' : 'person_outline'} />
        </div>
        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-semibold ${sidebar ? 'text-white' : 'text-on-surface'}`}>
            {currentUser ? currentUser.name : 'Invitado'}
          </p>
          <button
            type="button"
            onClick={() => (currentUser ? logout() : setLoginOpen(true))}
            className={`text-xs ${sidebar ? 'text-white/70 hover:text-white' : 'text-on-surface-variant hover:text-primary'}`}
          >
            {currentUser ? 'Cerrar sesión' : 'Iniciar sesión'}
          </button>
        </div>
      </div>
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}
