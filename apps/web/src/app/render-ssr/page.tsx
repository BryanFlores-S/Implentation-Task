import React, { Suspense } from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';

async function DynamicServerDetails() {
  // Reading request headers opts this component into request-time SSR under Next.js 16 cacheComponents
  const headersList = await headers();
  const host = headersList.get('host') || 'localhost:3000';
  const serverRenderedAt = new Date().toISOString();

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
      <h2 className="text-lg font-bold">Server Execution Metadata</h2>
      <dl className="grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-slate-500">Rendering Mode</dt>
          <dd className="font-mono font-semibold">Server-Side Rendering (SSR)</dd>
        </div>
        <div>
          <dt className="text-slate-500">Request Host Header</dt>
          <dd className="font-mono font-semibold">{host}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Server Timestamp (UTC)</dt>
          <dd className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
            {serverRenderedAt}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Server Runtime</dt>
          <dd className="font-mono font-semibold">{process.version}</dd>
        </div>
      </dl>
    </div>
  );
}

export default function RenderSsrPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200">
          SSR • Dynamic Request-Time HTML
        </span>
        <Link href="/render-csr" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
          Compare with CSR &rarr;
        </Link>
      </div>

      <h1 className="text-3xl font-extrabold">Server-Side Rendering (SSR) Demonstration</h1>
      <p className="text-slate-600 dark:text-slate-400">
        This page reads incoming HTTP request headers on the Node.js server inside a Suspense boundary, generating fresh HTML on every request.
      </p>

      <Suspense fallback={<p className="text-sm text-slate-500">Rendering on server...</p>}>
        <DynamicServerDetails />
      </Suspense>
    </div>
  );
}