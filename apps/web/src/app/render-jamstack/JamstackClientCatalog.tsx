'use client';

import { useEffect, useState } from 'react';

interface ApiService {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
}

export function JamstackClientCatalog() {
  const [services, setServices] = useState<ApiService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const rawApiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
    const apiBase = rawApiUrl.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(`${apiBase}/api/v1/services?limit=10`);
        if (!res.ok) {
          throw new Error(`API returned status ${res.status}`);
        }
        const json = (await res.json()) as { success: boolean; data?: ApiService[] };
        if (!cancelled) {
          setServices(json.data ?? []);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to reach decoupled API');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        Fetching live catalog from decoupled REST API...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
      >
        <p className="font-semibold">Decoupled API currently unreachable ({error})</p>
        <p className="mt-1 text-xs">
          Static Jamstack Markup remains available on the CDN edge while the backend API is offline.
          Start <code>apps/api</code> on port 4000 and refresh to hydrate live data.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {services.map((service) => (
        <article
          key={service.id}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-lg font-semibold">{service.name}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{service.description}</p>
          <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            {service.durationMinutes} min · ${Number(service.price).toFixed(2)} USD
          </p>
        </article>
      ))}
    </div>
  );
}
