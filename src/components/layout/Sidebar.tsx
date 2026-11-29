'use client';

import clsx from 'clsx';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '../common/Icon';
import { useCurrentUser } from '../../store/useAuthStore';
import { AuthStatus } from './AuthStatus';
import { NAV_ITEMS } from './navItems';

/** Menú lateral fijo para escritorio: panel verde sólido pegado al borde izquierdo, con
 * esquinas redondeadas del lado derecho (arriba y abajo). En mobile se oculta y el menú
 * vuelve al desplegable de Header. */
export default function Sidebar() {
  const pathname = usePathname();
  const currentUser = useCurrentUser();
  const navItems = NAV_ITEMS.filter((item) => !item.requiresAuth || currentUser);

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col rounded-tr-3xl rounded-br-3xl bg-primary shadow-xl xl:flex">
      <Link href="/" className="flex shrink-0 items-center gap-space-sm px-6 py-6">
        <div className="h-10 w-10 overflow-hidden rounded-full ring-1 ring-white/40">
          <Image src="/logo.jpg" alt="Perros Locos" width={40} height={40} className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col">
          <span className="font-display text-base uppercase leading-tight tracking-wide text-white">Perros Locos</span>
          <span className="font-label text-[10px] text-white/70">4.º Campeonato</span>
        </div>
      </Link>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 pb-6">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors',
                active ? 'bg-white font-bold text-primary' : 'text-white/80 hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon name={item.icon} className="text-lg" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <AuthStatus variant="sidebar" />
    </aside>
  );
}
