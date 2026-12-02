'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useServices } from '@/hooks/useBookingQueries';

export default function RenderCsrPage() {
  const [clientMountedAt, setClientMountedAt] = useState<string>('Hydrating...');
  const [userAgent, setUserAgent] = useState<string>('');
  const { data, isLoading, refetch } = useServices();

  useEffect(() => {
    setClientMountedAt(new Date().toISOString());
    setUserAgent(navigator.userAgent);
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
          CSR • Browser Hydration &amp; Client Fetch
        </span>
        <Link href="/render-ssr" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
          &larr; Compare with SSR
        </Link>
      </div>

      <h1 className="text-3xl font-extrabold">Client-Side Rendering (CSR) Demonstration</h1>
      <p className="text-slate-600 dark:text-slate-400">
        This component mounts in the browser using React hooks (<code>useEffect</code> and TanStack Query), fetching service catalog data asynchronously after initial hydration.
      </p>

      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Browser Runtime State</h2>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Re-fetch Client Data
          </button>
        </div>

        <div className="text-sm space-y-2">
          <p>
            <span className="text-slate-500">Client Hydration Timestamp: </span>
            <code className="font-semibold text-indigo-600 dark:text-indigo-400">{clientMountedAt}</code>
          </p>
          <p className="truncate">
            <span className="text-slate-500">Browser User-Agent: </span>
            <code className="text-xs">{userAgent || 'Detecting...'}</code>
          </p>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold mb-2">Async Fetched Services ({data?.data?.length ?? 0})</h3>
          {isLoading ? (
            <p className="text-xs text-slate-500">Fetching data on client...</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {data?.data?.map((srv) => (
                <li key={srv.id} className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/60">
                  <span>{srv.name}</span>
                  <span className="font-mono text-xs">{srv.durationMinutes} min</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}