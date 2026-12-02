import Link from 'next/link';
import { Calendar, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="py-12 space-y-12">
      <section className="text-center max-w-3xl mx-auto space-y-6">
        <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300">
          Universidad Central del Ecuador • Web Programming
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
          Smart Reservation &amp; Appointment Management
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          Schedule academic advising, technical reviews, and lab workstations with real-time status notifications and AI slot recommendations.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Link
            href="/appointments"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Book Appointment
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            View Dashboard
          </Link>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <Calendar className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-bold">Role-Based Scheduling</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Distinct workflows for CLIENT bookings and STAFF confirmations with instant filtering and pagination.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <Sparkles className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-bold">AI Slot Assistant</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Find optimal time windows based on your schedule preferences with human-in-the-loop confirmation.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <ShieldCheck className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-bold">Hardened Architecture</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Schema-validated forms with Zod, HttpOnly JWT sessions, and real-time WebSocket updates.
          </p>
        </div>
      </section>
    </div>
  );
}