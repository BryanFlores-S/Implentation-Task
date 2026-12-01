import Link from 'next/link';
import { JamstackClientCatalog } from './JamstackClientCatalog';

async function getStaticShellTimestamp() {
  'use cache';
  return new Date().toISOString();
}

export default async function RenderJamstackPage() {
  const staticShellBuiltAt = await getStaticShellTimestamp();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-block rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
            Unit 2 — Jamstack Architecture (JavaScript, APIs, Markup)
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Decoupled Presentation + Live REST API Hydration
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            This route demonstrates the three Jamstack pillars: pre-built static <strong>Markup</strong> served
            from the edge, client-side <strong>JavaScript</strong> hydration, and decoupled backend <strong>APIs</strong>{' '}
            (<code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">/api/v1/services</code>).
          </p>
          <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            Static Shell Built At: <time dateTime={staticShellBuiltAt}>{staticShellBuiltAt}</time>
          </p>
        </header>

        <section aria-label="Decoupled Jamstack API data">
          <JamstackClientCatalog />
        </section>

        <nav className="flex flex-wrap gap-3 text-sm">
          <Link href="/render-ssg" className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
            View SSG Route (/render-ssg)
          </Link>
          <Link href="/render-isr" className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
            View ISR Route (/render-isr)
          </Link>
        </nav>
      </div>
    </main>
  );
}
