'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiClient } from '@/lib/apiClient';
import { useAppStore } from '@/store/useAppStore';

const authSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters').optional().or(z.literal('')),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['CLIENT', 'STAFF']).optional(),
});

type AuthFormValues = z.infer<typeof authSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAppStore((s) => s.setUser);
  const [isRegister, setIsRegister] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: 'bryan@uce.edu.ec',
      password: 'Password123!',
      role: 'CLIENT',
    },
  });

  const onSubmit = async (values: AuthFormValues) => {
    setServerError(null);
    try {
      const res = isRegister
        ? await apiClient.register({
            fullName: values.fullName || 'New User',
            email: values.email,
            password: values.password,
            role: values.role || 'CLIENT',
          })
        : await apiClient.login({
            email: values.email,
            password: values.password,
          });

      if (!res.success || !res.data) {
        setServerError(res.error?.message || 'Authentication failed');
        return;
      }

      setUser(res.data);
      router.push('/dashboard');
    } catch {
      setServerError('Unable to reach authentication server');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
      <h1 className="text-2xl font-bold mb-2">
        {isRegister ? 'Create Account' : 'Sign In to UCE Reserve'}
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
        {isRegister
          ? 'Register as a client or staff coordinator.'
          : 'Use bryan@uce.edu.ec (CLIENT) or mateo@uce.edu.ec (STAFF) in mock mode.'}
      </p>

      {serverError && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {isRegister && (
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium mb-1">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              {...register('fullName')}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Mateo Males"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">
            Institutional Email
          </label>
          <input
            id="email"
            type="email"
            {...register('email')}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1">
            Password
          </label>
          <input
            id="password"
            type="password"
            {...register('password')}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
          )}
        </div>

        {isRegister && (
          <div>
            <label htmlFor="role" className="block text-sm font-medium mb-1">
              Account Role
            </label>
            <select
              id="role"
              {...register('role')}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="CLIENT">CLIENT (Book Appointments)</option>
              <option value="STAFF">STAFF (Manage &amp; Confirm)</option>
            </select>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 rounded-lg font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {isSubmitting ? 'Processing...' : isRegister ? 'Register' : 'Sign In'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={() => setIsRegister((prev) => !prev)}
          className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded"
        >
          {isRegister ? 'Already have an account? Sign in' : 'Need an account? Register here'}
        </button>
      </div>
    </div>
  );
}