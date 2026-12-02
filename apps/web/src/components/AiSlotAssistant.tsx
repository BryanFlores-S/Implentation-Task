'use client';

import React, { useState } from 'react';
import { Sparkles, CalendarCheck } from 'lucide-react';
import { useSuggestSlot } from '@/hooks/useBookingQueries';
import { AiSlotSuggestionResponse } from '@/types/api';

interface AiSlotAssistantProps {
  serviceId: string;
  onSelectSlot: (isoDateTime: string) => void;
}

export function AiSlotAssistant({ serviceId, onSelectSlot }: AiSlotAssistantProps) {
  const [open, setOpen] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<'MORNING' | 'AFTERNOON' | 'EVENING'>('MORNING');
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState<AiSlotSuggestionResponse | null>(null);

  const suggestMutation = useSuggestSlot();

  const handleAskAi = async () => {
    const res = await suggestMutation.mutateAsync({
      serviceId: serviceId || 'srv_01',
      preferredTimeOfDay: timeOfDay,
      userNotes: notes,
    });
    if (res.success && res.data) {
      setResult(res.data);
    }
  };

  // Format ISO string to YYYY-MM-DDTHH:mm for <input type="datetime-local">
  const toLocalInputFormat = (iso: string) => {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-violet-100 text-violet-900 hover:bg-violet-200 dark:bg-violet-900/40 dark:text-violet-200 dark:hover:bg-violet-900/60 focus:outline-none focus:ring-2 focus:ring-violet-500"
      >
        <Sparkles className="w-4 h-4" />
        {open ? 'Hide AI Slot Assistant' : 'Suggest Best Slot with AI'}
      </button>

      {open && (
        <div className="p-4 rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/60 dark:bg-violet-950/30 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="aiTimeOfDay" className="block text-xs font-semibold mb-1">
                Preferred Time of Day
              </label>
              <select
                id="aiTimeOfDay"
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value as 'MORNING' | 'AFTERNOON' | 'EVENING')}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                <option value="MORNING">Morning (08:00 - 12:00)</option>
                <option value="AFTERNOON">Afternoon (13:00 - 17:00)</option>
                <option value="EVENING">Evening (17:00 - 20:00)</option>
              </select>
            </div>

            <div>
              <label htmlFor="aiNotes" className="block text-xs font-semibold mb-1">
                Preference Constraint
              </label>
              <input
                id="aiNotes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Prefer Tuesday"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleAskAi}
                disabled={suggestMutation.isPending}
                className="w-full py-1.5 px-4 rounded-lg text-sm font-semibold bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50"
              >
                {suggestMutation.isPending ? 'Analyzing Slots...' : 'Generate Recommendations'}
              </button>
            </div>
          </div>

          {result && (
            <div className="space-y-2 pt-2 border-t border-violet-200 dark:border-violet-800">
              <div className="grid sm:grid-cols-2 gap-2">
                {result.suggestions.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div className="text-xs space-y-0.5">
                      <p className="font-bold">
                        {new Date(item.scheduledAt).toLocaleString()} ({Math.round(item.confidence * 100)}% match)
                      </p>
                      <p className="text-slate-600 dark:text-slate-400">{item.reason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectSlot(toLocalInputFormat(item.scheduledAt))}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      Apply
                    </button>
                  </div>
                ))}
              </div>
              <p className="text-[11px] italic text-slate-600 dark:text-slate-400">
                {result.disclaimer}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}