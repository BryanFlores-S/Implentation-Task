'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, Trash2, Check, X } from 'lucide-react';
import {
  useAppointments,
  useCreateAppointment,
  useDeleteAppointment,
  useServices,
  useUpdateAppointment,
} from '@/hooks/useBookingQueries';
import { StatusBadge } from '@/components/StatusBadge';
import { useAppStore } from '@/store/useAppStore';
import { AiSlotAssistant } from '@/components/AiSlotAssistant';

const bookingSchema = z.object({
  serviceId: z.string().min(1, 'Please select a service'),
  scheduledAt: z.string().min(1, 'Please choose a valid date and time'),
  notes: z.string().max(300, 'Notes cannot exceed 300 characters').optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export default function AppointmentsPage() {
  const user = useAppStore((s) => s.user);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const limit = 5;

  const { data: servicesRes } = useServices();
  const { data: appointmentsRes, isLoading } = useAppointments({
    status: statusFilter,
    search: searchTerm,
    page,
    limit,
  });

  const createMutation = useCreateAppointment();
  const updateMutation = useUpdateAppointment();
  const deleteMutation = useDeleteAppointment();

  const services = servicesRes?.data || [];
  const appointments = appointmentsRes?.data || [];
  const meta = appointmentsRes?.meta || { page: 1, limit, total: 0 };
  const totalPages = Math.max(1, Math.ceil(meta.total / limit));

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      serviceId: 'srv_01',
      scheduledAt: '',
      notes: '',
    },
  });

  const selectedServiceId = watch('serviceId');

  const onCreateBooking = async (values: BookingFormValues) => {
    const isoDate = new Date(values.scheduledAt).toISOString();
    await createMutation.mutateAsync({
      serviceId: values.serviceId,
      scheduledAt: isoDate,
      notes: values.notes,
    });
    reset({ serviceId: values.serviceId, scheduledAt: '', notes: '' });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Appointments &amp; Booking</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Book new sessions, filter existing reservations, and manage status updates.
        </p>
      </div>

      {/* Booking Form (React Hook Form + Zod) */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-bold mb-4">Schedule a New Reservation</h2>
        <form onSubmit={handleSubmit(onCreateBooking)} className="grid md:grid-cols-3 gap-4" noValidate>
          <div>
            <label htmlFor="serviceId" className="block text-sm font-medium mb-1">
              Service
            </label>
            <select
              id="serviceId"
              {...register('serviceId')}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {services.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.name} ({srv.durationMinutes} min - ${srv.price.toFixed(2)})
                </option>
              ))}
            </select>
            {errors.serviceId && (
              <p className="mt-1 text-xs text-rose-600">{errors.serviceId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="scheduledAt" className="block text-sm font-medium mb-1">
              Date &amp; Time
            </label>
            <input
              id="scheduledAt"
              type="datetime-local"
              {...register('scheduledAt')}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.scheduledAt && (
              <p className="mt-1 text-xs text-rose-600">{errors.scheduledAt.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium mb-1">
              Notes (Optional)
            </label>
            <input
              id="notes"
              type="text"
              {...register('notes')}
              placeholder="Topic or special requirements"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.notes && (
              <p className="mt-1 text-xs text-rose-600">{errors.notes.message}</p>
            )}
          </div>

          <div className="md:col-span-3 flex flex-wrap items-start justify-between gap-4 pt-2">
            <AiSlotAssistant
              serviceId={selectedServiceId}
              onSelectSlot={(localDateTime) =>
                setValue('scheduledAt', localDateTime, { shouldValidate: true })
              }
            />
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-5 py-2.5 rounded-xl font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {createMutation.isPending ? 'Booking...' : 'Confirm Reservation'}
            </button>
          </div>
        </form>
      </section>

      {/* Filters & Appointment List */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search appointments"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search by service, client, or notes..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="statusFilter" className="text-sm font-medium">
              Status:
            </label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <p className="text-sm text-slate-500 py-6 text-center">Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No matching appointments found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-2 font-medium">Service</th>
                  <th className="py-3 px-2 font-medium">Client</th>
                  <th className="py-3 px-2 font-medium">Date &amp; Time</th>
                  <th className="py-3 px-2 font-medium">Notes</th>
                  <th className="py-3 px-2 font-medium">Status</th>
                  <th className="py-3 px-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {appointments.map((apt) => (
                  <tr key={apt.id}>
                    <td className="py-3 px-2 font-medium">{apt.service?.name || apt.serviceId}</td>
                    <td className="py-3 px-2">{apt.client?.fullName || apt.clientId}</td>
                    <td className="py-3 px-2">{new Date(apt.scheduledAt).toLocaleString()}</td>
                    <td className="py-3 px-2 text-slate-500 max-w-xs truncate">{apt.notes || '—'}</td>
                    <td className="py-3 px-2">
                      <StatusBadge status={apt.status} />
                    </td>
                    <td className="py-3 px-2 text-right space-x-1">
                      {user?.role === 'STAFF' && apt.status === 'PENDING' && (
                        <button
                          type="button"
                          title="Confirm Appointment"
                          aria-label={`Confirm appointment ${apt.id}`}
                          onClick={() =>
                            updateMutation.mutate({ id: apt.id, payload: { status: 'CONFIRMED' } })
                          }
                          className="p-1.5 rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      {apt.status !== 'CANCELLED' && (
                        <button
                          type="button"
                          title="Cancel Appointment"
                          aria-label={`Cancel appointment ${apt.id}`}
                          onClick={() =>
                            updateMutation.mutate({ id: apt.id, payload: { status: 'CANCELLED' } })
                          }
                          className="p-1.5 rounded bg-amber-100 text-amber-800 hover:bg-amber-200"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        title="Delete Appointment"
                        aria-label={`Delete appointment ${apt.id}`}
                        onClick={() => deleteMutation.mutate(apt.id)}
                        className="p-1.5 rounded bg-rose-100 text-rose-800 hover:bg-rose-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800 text-sm">
          <span className="text-slate-500">
            Page {meta.page} of {totalPages} ({meta.total} total)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}