import Link from 'next/link';
import { cacheLife } from 'next/cache';

interface ServiceItem {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
}

const FALLBACK_SERVICES: ServiceItem[] = [
  {
    id: 'srv_01',
    name: 'Academic Advising Session',
    description: '30-minute one-on-one mentoring on curriculum, credits, and semester planning.',
    durationMinutes: 30,
    price: 0,
  },
  {
    id: 'srv_02',
    name: 'Thesis & Capstone Review',
    description: '45-minute technical review of research methodology and software architecture.',
    durationMinutes: 45,
    price: 15,
  },
];

async function fetchCatalogWithRevalidation(): Promise<{
  services: ServiceItem[];
  source: 'live-api' | 'build-fallback';
  generatedAt: string;
}> {
  'use cache';
  cacheLife({ revalidate: 60 });
  const generatedAt = new Date().toISOString();
  const rawApiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const apiUrl = rawApiUrl.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
  try {
    const res = await fetch(`${apiUrl}/api/v1/services?limit=10`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) {
      return { services: FALLBACK_SERVICES, source: 'build-fallback', generatedAt };
    }
    const json = (await res.json()) as { success: boolean; data?: ServiceItem[] };
    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
      return { services: json.data, source: 'live-api', generatedAt };
    }
    return { services: FALLBACK_SERVICES, source: 'build-fallback', generatedAt };
  } catch {
    return { services: FALLBACK_SERVICES, source: 'build-fallback', generatedAt };
  }
}

export default async function RenderIsrPage() {
  const { services, source, generatedAt } = await fetchCatalogWithRevalidation();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
            Unit 2 — Incremental Static Regeneration (ISR)
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Revalidated Academic Service Board (60s TTL)
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Configured with <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">export const revalidate = 60</code>.
            Cached HTML is served instantly; after 60 seconds, the next request triggers background regeneration
            without rebuilding the entire Next.js application.
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>
              Last Regenerated: <time dateTime={generatedAt}>{generatedAt}</time>
            </span>
            <span>Data Source: {source}</span>
          </div>
        </header>

        <section aria-label="ISR service list" className="grid gap-4 sm:grid-cols-2">
          {services.map((service) => (
            <article
              key={service.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="text-lg font-semibold">{service.name}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {service.description}
              </p>
              <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                {service.durationMinutes} min · ${Number(service.price).toFixed(2)} USD
              </p>
            </article>
          ))}
        </section>

        <nav className="flex flex-wrap gap-3 text-sm">
          <Link href="/render-ssg" className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
            View SSG Route (/render-ssg)
          </Link>
          <Link href="/render-jamstack" className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
            View Jamstack Route (/render-jamstack)
          </Link>
        </nav>
      </div>
    </main>
  );
}
