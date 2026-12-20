'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import { Search, Plus, Trash2, Power, Shield, UserCheck } from 'lucide-react';
import {
  useCreateService,
  useDeleteService,
  useServices,
  useUpdateService,
  useUpdateUser,
  useUsers,
} from '@/hooks/useBookingQueries';
import { useAppStore } from '@/store/useAppStore';
import { ServiceDTO, UserDTO } from '@/types/api';

const serviceSchema = z.object({
  name: z.string().trim().min(2, 'Service name must be at least 2 characters').max(120),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(500),
  durationMinutes: z.coerce.number().int().min(5, 'Minimum 5 min').max(480, 'Max 480 min'),
  price: z.coerce.number().min(0, 'Price cannot be negative').max(10000),
});

type ServiceFormInput = z.input<typeof serviceSchema>;
type ServiceFormValues = z.output<typeof serviceSchema>;

function extractError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as { error?: { message?: string } } | undefined;
    if (body?.error?.message) return body.error.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export default function ServicesAndUsersPage() {
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);
  const isStaff = user?.role === 'STAFF';

  const [serviceSearch, setServiceSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [editingService, setEditingService] = useState<ServiceDTO | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [profileName, setProfileName] = useState(user?.fullName ?? '');

  const { data: servicesRes, isLoading: loadingServices } = useServices(serviceSearch);
  const { data: usersRes, isLoading: loadingUsers } = useUsers(
    { search: userSearch, page: 1, limit: 20 },
    isStaff
  );

  const createServiceMut = useCreateService();
  const updateServiceMut = useUpdateService();
  const deleteServiceMut = useDeleteService();
  const updateUserMut = useUpdateUser();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormInput, unknown, ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: '',
      description: '',
      durationMinutes: 30,
      price: 0,
    },
  });

  const services = servicesRes?.data || [];
  const users = usersRes?.data || [];

  const onSubmitService = async (values: ServiceFormValues) => {
    setErrorMsg(null);
    setFeedback(null);
    try {
      if (editingService) {
        await updateServiceMut.mutateAsync({ id: editingService.id, payload: values });
        setFeedback(`Service "${values.name}" updated.`);
        setEditingService(null);
      } else {
        await createServiceMut.mutateAsync({ ...values, isActive: true });
        setFeedback(`Service "${values.name}" created.`);
      }
      reset({ name: '', description: '', durationMinutes: 30, price: 0 });
    } catch (err) {
      setErrorMsg(extractError(err, 'Failed to save service.'));
    }
  };

  const handleStartEdit = (srv: ServiceDTO) => {
    setEditingService(srv);
    reset({
      name: srv.name,
      description: srv.description,
      durationMinutes: srv.durationMinutes,
      price: srv.price,
    });
  };

  const handleToggleActive = async (srv: ServiceDTO) => {
    setErrorMsg(null);
    setFeedback(null);
    try {
      await updateServiceMut.mutateAsync({ id: srv.id, payload: { isActive: !srv.isActive } });
      setFeedback(`Service "${srv.name}" is now ${!srv.isActive ? 'active' : 'inactive'}.`);
    } catch (err) {
      setErrorMsg(extractError(err, 'Failed to toggle service status.'));
    }
  };

  const handleDeleteService = async (id: string) => {
    setErrorMsg(null);
    setFeedback(null);
    try {
      await deleteServiceMut.mutateAsync(id);
      setFeedback('Service removed or deactivated.');
    } catch (err) {
      setErrorMsg(extractError(err, 'Failed to delete service.'));
    }
  };

  const handleToggleRole = async (target: UserDTO) => {
    setErrorMsg(null);
    setFeedback(null);
    const nextRole = target.role === 'STAFF' ? 'CLIENT' : 'STAFF';
    try {
      await updateUserMut.mutateAsync({ id: target.id, payload: { role: nextRole } });
      setFeedback(`Updated ${target.fullName} role to ${nextRole}.`);
    } catch (err) {
      setErrorMsg(extractError(err, 'Failed to update user role.'));
    }
  };

  const handleUpdateOwnProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || profileName.trim().length < 2) return;
    setErrorMsg(null);
    setFeedback(null);
    try {
      const res = await updateUserMut.mutateAsync({
        id: user.id,
        payload: { fullName: profileName.trim() },
      });
      if (res.success && res.data) {
        setUser(res.data);
        setFeedback('Your profile name has been updated.');
      }
    } catch (err) {
      setErrorMsg(extractError(err, 'Failed to update profile.'));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Services Catalog &amp; User Administration</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Browse available academic services. STAFF coordinators can create, edit, or deactivate services and manage user roles.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-sm text-emerald-800 dark:text-emerald-200"
        >
          {feedback}
        </div>
      )}

      {/* Services Management (STAFF Create / Edit Form) */}
      {isStaff && (
        <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-600" aria-hidden="true" />
            {editingService ? `Edit Service: ${editingService.name}` : 'Create New Service'}
          </h2>
          <form onSubmit={handleSubmit(onSubmitService)} className="grid md:grid-cols-2 gap-4" noValidate>
            <div>
              <label htmlFor="srvName" className="block text-sm font-medium mb-1">
                Service Name
              </label>
              <input
                id="srvName"
                type="text"
                {...register('name')}
                placeholder="e.g., Cloud Lab Orientation"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="srvDuration" className="block text-sm font-medium mb-1">
                  Duration (min)
                </label>
                <input
                  id="srvDuration"
                  type="number"
                  {...register('durationMinutes')}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.durationMinutes && (
                  <p className="mt-1 text-xs text-rose-600">{errors.durationMinutes.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="srvPrice" className="block text-sm font-medium mb-1">
                  Price (USD)
                </label>
                <input
                  id="srvPrice"
                  type="number"
                  step="0.5"
                  {...register('price')}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.price && <p className="mt-1 text-xs text-rose-600">{errors.price.message}</p>}
              </div>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="srvDesc" className="block text-sm font-medium mb-1">
                Description
              </label>
              <input
                id="srvDesc"
                type="text"
                {...register('description')}
                placeholder="Brief summary of the session scope"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
              )}
            </div>

            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {editingService ? 'Save Changes' : 'Add Service'}
              </button>
              {editingService && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingService(null);
                    reset({ name: '', description: '', durationMinutes: 30, price: 0 });
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      {/* Services Table */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold">Available Services</h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search services"
              value={serviceSearch}
              onChange={(e) => setServiceSearch(e.target.value)}
              placeholder="Search services..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
        </div>

        {loadingServices ? (
          <p className="text-sm text-slate-500 py-4">Loading services...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 px-2 font-medium">Name</th>
                  <th className="py-2.5 px-2 font-medium">Duration</th>
                  <th className="py-2.5 px-2 font-medium">Price</th>
                  <th className="py-2.5 px-2 font-medium">Status</th>
                  {isStaff && <th className="py-2.5 px-2 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {services.map((srv) => (
                  <tr key={srv.id}>
                    <td className="py-3 px-2">
                      <p className="font-semibold">{srv.name}</p>
                      <p className="text-xs text-slate-500">{srv.description}</p>
                    </td>
                    <td className="py-3 px-2">{srv.durationMinutes} min</td>
                    <td className="py-3 px-2">${srv.price.toFixed(2)}</td>
                    <td className="py-3 px-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          srv.isActive
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {srv.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    {isStaff && (
                      <td className="py-3 px-2 text-right space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(srv)}
                          className="px-2.5 py-1 rounded text-xs font-medium bg-indigo-100 text-indigo-800 hover:bg-indigo-200"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          title="Toggle Active Status"
                          aria-label={`Toggle ${srv.name}`}
                          onClick={() => handleToggleActive(srv)}
                          className="p-1.5 rounded bg-amber-100 text-amber-800 hover:bg-amber-200"
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete Service"
                          aria-label={`Delete ${srv.name}`}
                          onClick={() => handleDeleteService(srv.id)}
                          className="p-1.5 rounded bg-rose-100 text-rose-800 hover:bg-rose-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Own Profile Update (All Authenticated Users) */}
      {user && (
        <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-600" aria-hidden="true" />
            My Account Profile ({user.role})
          </h2>
          <form onSubmit={handleUpdateOwnProfile} className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[220px]">
              <label htmlFor="profileName" className="block text-sm font-medium mb-1">
                Display Name
              </label>
              <input
                id="profileName"
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Update Profile
            </button>
          </form>
        </section>
      )}

      {/* Users Management (STAFF Only) */}
      {isStaff && (
        <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-600" aria-hidden="true" />
              User Role Directory (STAFF Only)
            </h2>
            <input
              type="search"
              aria-label="Search users"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Filter users by name or email..."
              className="w-full sm:w-72 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>

          {loadingUsers ? (
            <p className="text-sm text-slate-500">Loading users...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 px-2 font-medium">Name</th>
                    <th className="py-2.5 px-2 font-medium">Email</th>
                    <th className="py-2.5 px-2 font-medium">Role</th>
                    <th className="py-2.5 px-2 font-medium text-right">Role Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 px-2 font-medium">{u.fullName}</td>
                      <td className="py-2.5 px-2 text-slate-500">{u.email}</td>
                      <td className="py-2.5 px-2">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleRole(u)}
                          disabled={u.id === user?.id}
                          className="px-3 py-1 rounded text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                        >
                          Switch to {u.role === 'STAFF' ? 'CLIENT' : 'STAFF'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
