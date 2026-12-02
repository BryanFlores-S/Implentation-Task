'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, CheckCircle2, Clock, Layers, Plus } from 'lucide-react';
import { useDashboardSummary, useAppointments } from '@/hooks/useBookingQueries';
import { StatusBadge } from '@/components/StatusBadge';

export default function DashboardPage() {
  const { data: summaryRes, isLoading: loadingSummary } = useDashboardSummary();
  const { data: recentRes, isLoading: loadingRecent } = useAppointments({ page: 1, limit: 5 });

  const summary = summaryRes?.data;
  const recentAppointments = recentRes?.data || [];

  const cards = [
    { label: 'Total Appointments', value: summary?.totalAppointments ?? 0, icon: Calendar, color: 'text-indigo-600' },
    { label: 'Pending Review', value: summary?.pendingCount ?? 0, icon: Clock, color: 'text-amber-600' },
    { label: 'Confirmed Slots', value: summary?.confirmedCount ?? 0, icon: CheckCircle2, color: 'text-emerald-600' },
    { label: 'Active Services', value: summary?.activeServicesCount ?? 0, icon: Layers, color: 'text-blue-600' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Operations Dashboard</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Real-time overview of reservation volume and upcoming sessions.
          </p>
        </div>
        <Link
          href="/appointments"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <Plus className="w-4 h-4" />
          New Appointment
        </Link>
      </div>

      <section aria-label="Key Performance Indicators" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="text-3xl font-extrabold mt-1">
                  {loadingSummary ? '—' : card.value}
                </p>
              </div>
              <Icon className={`w-8 h-8 ${card.color}`} aria-hidden="true" />
            </div>
          );
        })}
      </section>

      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent Appointments</h2>
          <Link href="/appointments" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
            View all
          </Link>
        </div>

        {loadingRecent ? (
          <p className="text-sm text-slate-500">Loading schedule...</p>
        ) : recentAppointments.length === 0 ? (
          <p className="text-sm text-slate-500">No appointments scheduled yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-2 font-medium">Service</th>
                  <th className="py-3 px-2 font-medium">Client</th>
                  <th className="py-3 px-2 font-medium">Scheduled At</th>
                  <th className="py-3 px-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentAppointments.map((apt) => (
                  <tr key={apt.id}>
                    <td className="py-3 px-2 font-medium">{apt.service?.name || apt.serviceId}</td>
                    <td className="py-3 px-2">{apt.client?.fullName || apt.clientId}</td>
                    <td className="py-3 px-2">{new Date(apt.scheduledAt).toLocaleString()}</td>
                    <td className="py-3 px-2">
                      <StatusBadge status={apt.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}