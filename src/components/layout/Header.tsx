'use client';

import clsx from 'clsx';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../common/Icon';
import { useCurrentUser } from '../../store/useAuthStore';
import { useTeamsStore } from '../../store/useTeamsStore';
import { useTournamentInfoStore } from '../../store/useTournamentInfoStore';
import { AuthStatus } from './AuthStatus';
import { NAV_ITEMS } from './navItems';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const currentUser = useCurrentUser();
  const navItems = NAV_ITEMS.filter((item) => !item.requiresAuth || currentUser);

  const teams = useTeamsStore((s) => s.teams);

  const tournamentInfo = useTournamentInfoStore((s) => s.info);
  const tournamentInfoLoaded = useTournamentInfoStore((s) => s.loaded);
  const loadTournamentInfo = useTournamentInfoStore((s) => s.load);

  useEffect(() => {
    if (!tournamentInfoLoaded) void loadTournamentInfo();
  }, [tournamentInfoLoaded, loadTournamentInfo]);

  const currentPage = NAV_ITEMS.find((item) => item.href === pathname);

  const results = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return [];
    return teams.filter((t) => t.name.toLowerCase().includes(term)).slice(0, 5);
  }, [search, teams]);

  function goTo(href: string) {
    setSearch('');
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(href);
  }

  return (
    <header className="sticky top-0 z-30 w-full border-b border-outline-variant bg-surface/85 backdrop-blur-xl">
      <div className="flex h-20 w-full items-center justify-between gap-gutter px-margin md:px-margin-tablet">
        <Link href="/" className="group flex min-w-0 shrink-0 items-center gap-space-sm xl:hidden">
          <div className="h-9 w-9 overflow-hidden rounded-full ring-1 ring-outline-variant transition-transform group-hover:scale-105">
            <Image src="/logo.jpg" alt="Perros Locos" width={36} height={36} className="h-full w-full object-cover" />
          </div>
          <div className="hidden flex-col sm:flex">
            <span className="font-display text-headline-sm uppercase tracking-wide text-on-surface">Perros Locos</span>
            <span className="font-label text-[10px] text-primary">4.º Campeonato</span>
          </div>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center gap-2 text-sm xl:flex" aria-label="Breadcrumb">
          <Link href="/" className="shrink-0 font-medium text-on-surface-variant transition hover:text-primary">
            {tournamentInfo.name}
          </Link>
          {currentPage && currentPage.href !== '/' && (
            <>
              <Icon name="chevron_right" className="shrink-0 text-base text-outline" />
              <span className="truncate font-semibold text-on-surface">{currentPage.label}</span>
            </>
          )}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-space-md xl:flex-none">
          <div className="relative hidden md:block" ref={searchRef}>
            <Icon name="search" className="pointer-events-none absolute left-space-sm top-1/2 -translate-y-1/2 text-base text-on-surface-variant" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
              placeholder="Buscar equipo…"
              className="w-56 rounded-lg border border-outline-variant bg-surface-container-low py-space-xs pl-9 pr-space-sm text-sm text-on-surface placeholder:text-on-surface-variant outline-none focus:border-primary lg:w-64"
            />
            {searchOpen && search && (
              <div className="absolute right-0 top-full mt-2 w-72 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-xl">
                {results.length === 0 && <p className="px-4 py-3 text-sm text-on-surface-variant">Sin resultados.</p>}
                {results.length > 0 && (
                  <div className="py-1">
                    {results.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => goTo('/equipos')}
                        className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-on-surface hover:bg-surface-container-high"
                      >
                        <Icon name="shield" className="text-base text-on-surface-variant" />
                        {t.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface xl:hidden"
            aria-label="Abrir menú"
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-outline-variant bg-surface-container-lowest xl:hidden">
          <nav className="flex flex-col gap-1 px-margin py-space-md">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={clsx(
                    'flex items-center gap-space-sm rounded-lg px-space-md py-space-sm text-sm font-medium',
                    active ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
                  )}
                >
                  <Icon name={item.icon} className="text-lg" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <AuthStatus variant="menu" />
        </div>
      )}
    </header>
  );
}
