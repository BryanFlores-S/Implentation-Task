import Link from 'next/link';

async function getBuildTimestamp() {
  'use cache';
  return new Date().toISOString();
}

const STATIC_SERVICES = [
  {
    id: 'srv_01',
    name: 'Academic Advising Session',
    durationMinutes: 30,
    price: 0,
    description: 'One-on-one mentoring on curriculum, credits, and semester planning.',
  },
  {
    id: 'srv_02',
    name: 'Thesis & Capstone Review',
    durationMinutes: 45,
    price: 15,
    description: 'Technical review of research methodology and software architecture.',
  },
  {
    id: 'srv_03',
    name: 'Laboratory Equipment Reservation',
    durationMinutes: 60,
    price: 10,
    description: 'Access to the Systems Engineering networking and cloud lab.',
  },
  {
    id: 'srv_04',
    name: 'Enrollment & Transcript Verification',
    durationMinutes: 20,
    price: 5,
    description: 'Administrative appointment for official academic records.',
  },
  {
    id: 'srv_05',
    name: 'Career & Internship Counseling',
    durationMinutes: 40,
    price: 0,
    description: 'Portfolio review and pre-professional internship placement guidance.',
  },
];

export default async function RenderSsgPage() {
  const builtAt = await getBuildTimestamp();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
            Unit 2 — Static Site Generation (SSG)
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            University Service Catalog (Pre-rendered at Build Time)
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Generated once during <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">next build</code>{' '}
            using Next.js App Router (<code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">dynamic = &apos;force-static&apos;</code>).
            Unlike Pages Router <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">getStaticProps</code>, App Router Server Components
            are statically compiled by default with zero client-side data-fetching JavaScript.
          </p>
          <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            Static HTML Build Timestamp: <time dateTime={builtAt}>{builtAt}</time>
          </p>
        </header>

        <section aria-label="Static service catalog" className="grid gap-4 sm:grid-cols-2">
          {STATIC_SERVICES.map((service) => (
            <article
              key={service.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <h2 className="text-lg font-semibold">{service.name}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {service.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span>Duration: {service.durationMinutes} min</span>
                <span>Fee: ${service.price.toFixed(2)} USD</span>
              </div>
            </article>
          ))}
        </section>

        <nav className="flex flex-wrap gap-3 text-sm">
          <Link href="/render-isr" className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
            View ISR Route (/render-isr)
          </Link>
          <Link href="/render-jamstack" className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
            View Jamstack Route (/render-jamstack)
          </Link>
        </nav>
      </div>
    </main>
  );
}
