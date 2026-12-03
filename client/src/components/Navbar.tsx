'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useState } from 'react';
import { BookMarked, LogOut, Menu, Settings, User, X } from 'lucide-react';
import { useAuth } from './AuthProvider';

const NAV_LINKS = [
  { href: '/catalog', label: 'Catalog' },
  { href: '/#featured', label: 'Featured' },
  { href: '/my-shelf', label: 'My Shelf' },
  { href: '/manage', label: 'Manage' },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isLoading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'BN';

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          href="/"
          className="font-serif text-2xl font-semibold tracking-tight text-primary whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-primary"
        >
          BookNook
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-base-content/80"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href !== '/#featured' &&
              (pathname === item.href || pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap shrink-0 border-b-2 py-0.5 transition-colors duration-150 ${
                  isActive
                    ? 'border-accent text-primary font-semibold'
                    : 'border-transparent hover:border-base-300 hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {isLoading ? (
            <div className="h-9 w-24 animate-pulse rounded-md bg-base-200" />
          ) : user ? (
            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                className="flex items-center gap-2.5 rounded-md border border-base-300 bg-base-200/70 px-3 py-1.5 text-sm font-medium text-base-content transition-colors hover:border-primary/40 whitespace-nowrap shrink-0"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-content">
                  {initials}
                </span>
                <span className="hidden sm:inline max-w-[120px] truncate">{user.name}</span>
              </button>
              <ul
                tabIndex={0}
                className="dropdown-content menu mt-2 w-56 rounded-lg border border-base-300 bg-base-100 p-2 shadow-lg"
              >
                <li className="px-3 py-2 border-b border-base-300/70 mb-1">
                  <div className="flex flex-col items-start gap-0.5 p-0 hover:bg-transparent cursor-default">
                    <span className="font-medium text-base-content truncate w-full">
                      {user.name}
                    </span>
                    <span className="text-xs text-base-content/60 truncate w-full">
                      {user.email}
                    </span>
                  </div>
                </li>
                <li>
                  <Link href="/my-shelf" className="gap-2.5 text-sm">
                    <BookMarked className="h-4 w-4 text-primary" />
                    My Shelf
                  </Link>
                </li>
                <li>
                  <Link href="/manage" className="gap-2.5 text-sm">
                    <Settings className="h-4 w-4 text-primary" />
                    Manage Library
                  </Link>
                </li>
                <li className="mt-1 border-t border-base-300/70 pt-1">
                  <button
                    type="button"
                    onClick={signOut}
                    className="gap-2.5 text-sm text-error hover:bg-error/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <Link
              href="/login"
              className="btn btn-primary btn-sm px-4 font-medium whitespace-nowrap shrink-0"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              Sign In
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="btn btn-ghost btn-sm px-2 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Responsive Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-base-300 bg-base-100 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href !== '/#featured' &&
                (pathname === item.href || pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-content'
                      : 'text-base-content hover:bg-base-200'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
