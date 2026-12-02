'use client';

import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { DemoTabs } from '@/components/DemoTabs';

const validationSchema = Yup.object({
  clientName: Yup.string().min(3, 'Minimum 3 characters').required('Client name is required'),
  serviceCode: Yup.string().required('Service code is required'),
  preferredDate: Yup.string().required('Preferred date is required'),
});

export default function FormikDemoPage() {
  const [submittedPayload, setSubmittedPayload] = useState<Record<string, string> | null>(null);

  const formik = useFormik({
    initialValues: {
      clientName: '',
      serviceCode: 'SRV-01',
      preferredDate: '',
    },
    validationSchema,
    onSubmit: (values) => {
      setSubmittedPayload(values);
    },
  });

  return (
    <div className="max-w-2xl mx-auto">
      <DemoTabs />
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h1 className="text-2xl font-bold">Formik + Yup Validation Demo</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Demonstrates imperative state management and schema validation with Formik and Yup as an alternative to React Hook Form + Zod.
        </p>

        <form onSubmit={formik.handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="clientName" className="block text-sm font-medium mb-1">
              Client Full Name
            </label>
            <input
              id="clientName"
              name="clientName"
              type="text"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.clientName}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
              placeholder="Mateo Males"
            />
            {formik.touched.clientName && formik.errors.clientName && (
              <p className="mt-1 text-xs text-rose-600">{formik.errors.clientName}</p>
            )}
          </div>

          <div>
            <label htmlFor="serviceCode" className="block text-sm font-medium mb-1">
              Service Code
            </label>
            <select
              id="serviceCode"
              name="serviceCode"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.serviceCode}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="SRV-01">SRV-01 — Academic Advising</option>
              <option value="SRV-02">SRV-02 — Architecture Review</option>
            </select>
          </div>

          <div>
            <label htmlFor="preferredDate" className="block text-sm font-medium mb-1">
              Preferred Date
            </label>
            <input
              id="preferredDate"
              name="preferredDate"
              type="date"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.preferredDate}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
            />
            {formik.touched.preferredDate && formik.errors.preferredDate && (
              <p className="mt-1 text-xs text-rose-600">{formik.errors.preferredDate}</p>
            )}
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Validate with Formik
          </button>
        </form>

        {submittedPayload && (
          <pre className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs overflow-x-auto">
            {JSON.stringify(submittedPayload, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}