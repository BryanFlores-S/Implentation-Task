'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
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
import { AppointmentStatus } from '@/types/api';

const bookingSchema = z.object({
  serviceId: z.string().min(1, 'Please select a service'),
  scheduledAt: z.string().min(1, 'Please choose a valid date and time'),
  notes: z.string().max(300, 'Notes cannot exceed 300 characters').optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

function extractApiError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as
      | { error?: { message?: string; details?: { field: string; issue: string }[] } }
      | undefined;
    const detail = body?.error?.details?.[0]?.issue;
    if (detail) return `${body?.error?.message ?? fallback}: ${detail}`;
    if (body?.error?.message) return body.error.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export default function AppointmentsPage() {
  const user = useAppStore((s) => s.user);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const limit = 5;

  const { data: servicesRes, isError: isServicesError } = useServices();
  const {
    data: appointmentsRes,
    isLoading,
    isError: isAppointmentsError,
    error: appointmentsQueryError,
  } = useAppointments({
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
    setActionError(null);
    setActionFeedback(null);
    try {
      const isoDate = new Date(values.scheduledAt).toISOString();
      const res = await createMutation.mutateAsync({
        serviceId: values.serviceId,
        scheduledAt: isoDate,
        notes: values.notes,
      });
      if (!res.success) {
        setActionError(res.error?.message || 'Could not create reservation.');
        return;
      }
      setActionFeedback('Appointment created successfully (PENDING confirmation).');
      reset({ serviceId: values.serviceId, scheduledAt: '', notes: '' });
    } catch (err) {
      setActionError(extractApiError(err, 'Failed to create reservation. Please sign in and verify a future date.'));
    }
  };

  const handleStatusUpdate = async (id: string, status: AppointmentStatus) => {
    setActionError(null);
    setActionFeedback(null);
    try {
      const res = await updateMutation.mutateAsync({ id, payload: { status } });
      if (!res.success) {
        setActionError(res.error?.message || 'Could not update appointment.');
        return;
      }
      setActionFeedback(`Appointment status updated to ${status}.`);
    } catch (err) {
      setActionError(extractApiError(err, 'Failed to update appointment status.'));
    }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    setActionFeedback(null);
    try {
      const res = await deleteMutation.mutateAsync(id);
      if (!res.success) {
        setActionError(res.error?.message || 'Could not delete appointment.');
        return;
      }
      setActionFeedback('Appointment removed successfully.');
    } catch (err) {
      setActionError(extractApiError(err, 'Failed to delete appointment.'));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Appointments &amp; Booking</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Book new sessions, filter existing reservations, and manage status updates.
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-200"
        >
          {actionError}
        </div>
      )}

      {actionFeedback && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-sm text-emerald-800 dark:text-emerald-200"
        >
          {actionFeedback}
        </div>
      )}

      {/* Booking Form (React Hook Form + Zod) */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-bold mb-4">Schedule a New Reservation</h2>
        {isServicesError && (
          <p role="alert" className="mb-3 text-xs text-rose-600">
            Unable to load service catalog from backend API.
          </p>
        )}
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

        {isAppointmentsError ? (
          <div
            role="alert"
            className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-200"
          >
            {extractApiError(
              appointmentsQueryError,
              'Sign in to load your scheduled appointments from the server.'
            )}
          </div>
        ) : isLoading ? (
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
                          onClick={() => handleStatusUpdate(apt.id, 'CONFIRMED')}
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
                          onClick={() => handleStatusUpdate(apt.id, 'CANCELLED')}
                          className="p-1.5 rounded bg-amber-100 text-amber-800 hover:bg-amber-200"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        title="Delete Appointment"
                        aria-label={`Delete appointment ${apt.id}`}
                        onClick={() => handleDelete(apt.id)}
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
