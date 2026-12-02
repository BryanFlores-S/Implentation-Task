'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/demos/formik', label: '1. Formik + Yup' },
  { href: '/demos/chakra', label: '2. Chakra UI' },
  { href: '/demos/mui', label: '3. Material UI (MUI)' },
];

export function DemoTabs() {
  const pathname = usePathname();
  return (
    <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            pathname === tab.href
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}