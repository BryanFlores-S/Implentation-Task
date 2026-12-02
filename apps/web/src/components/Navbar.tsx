'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Calendar, LayoutDashboard, Moon, Sun, LogOut, LogIn } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { apiClient } from '@/lib/apiClient';
import { WsNotificationBell } from './WsNotificationBell';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, setUser, darkMode, toggleDarkMode } = useAppStore();

  const handleLogout = async () => {
    await apiClient.logout();
    setUser(null);
    router.push('/login');
  };

  const navLinkClass = (path: string) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
      pathname === path
        ? 'bg-indigo-600 text-white'
        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur">
      <nav
        aria-label="Primary Navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"
      >
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-indigo-600 dark:text-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded"
          >
            UCE Reserve
          </Link>

          <div className="hidden md:flex items-center gap-2">
            <Link href="/dashboard" className={navLinkClass('/dashboard')}>
              <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
              Dashboard
            </Link>
            <Link href="/appointments" className={navLinkClass('/appointments')}>
              <Calendar className="w-4 h-4" aria-hidden="true" />
              Appointments
            </Link>
            <Link href="/demos/formik" className={navLinkClass('/demos/formik')}>
              Demos
            </Link>
            <Link href="/render-ssr" className={navLinkClass('/render-ssr')}>
              SSR/CSR
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Placeholder slot where we will mount WS Notification Bell in Phase 2 */}
          <WsNotificationBell />

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-block text-xs font-medium px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {user.fullName} ({user.role})
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              Sign In
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}