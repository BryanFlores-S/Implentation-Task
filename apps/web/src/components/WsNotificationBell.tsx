'use client';

import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useAppStore } from '@/store/useAppStore';
import { WsNotificationEvent } from '@/types/api';

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000/ws';

export function WsNotificationBell() {
  const [open, setOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const queryClient = useQueryClient();
  const { notifications, addNotification, markAllNotificationsRead } = useAppStore();

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (USE_MOCK) {
      setConnected(true);
      return;
    }

    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket(WS_URL);

      socket.onopen = () => setConnected(true);
      socket.onclose = () => setConnected(false);
      socket.onerror = () => setConnected(false);

      socket.onmessage = (event) => {
        try {
          const parsed: WsNotificationEvent = JSON.parse(event.data);
          if (parsed.event === 'APPOINTMENT_STATUS_UPDATED') {
            addNotification(parsed);
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
          }
        } catch {
          // Ignore non-JSON heartbeat frames
        }
      };
    } catch {
      setConnected(false);
    }

    return () => {
      socket?.close();
    };
  }, [addNotification, queryClient]);

  const simulateIncomingWsEvent = () => {
    addNotification({
      event: 'APPOINTMENT_STATUS_UPDATED',
      payload: {
        appointmentId: 'apt_01',
        userId: 'usr_01',
        status: 'CONFIRMED',
        message: 'Your Academic Advising Session has been confirmed.',
        timestamp: new Date().toISOString(),
      },
    });
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <Bell className="w-4 h-4" />
        <span
          title={connected ? 'WebSocket Connected' : 'WebSocket Disconnected'}
          className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
            connected ? 'bg-emerald-500' : 'bg-slate-400'
          }`}
        />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-rose-600 text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Real-time notifications panel"
          className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg p-4 z-50 space-y-3"
        >
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="text-sm font-bold">Live Notifications</span>
            <div className="flex items-center gap-2">
              {USE_MOCK && (
                <button
                  type="button"
                  onClick={simulateIncomingWsEvent}
                  className="text-xs px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300"
                >
                  Simulate WS
                </button>
              )}
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-xs inline-flex items-center gap-1 text-slate-500 hover:text-indigo-600"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark read
                </button>
              )}
            </div>
          </div>

          {notifications.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">No notifications received yet.</p>
          ) : (
            <ul className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {notifications.map((item) => (
                <li
                  key={item.id}
                  className={`py-2.5 text-xs space-y-1 ${
                    item.read ? 'opacity-60' : 'font-medium'
                  }`}
                >
                  <p>{item.message}</p>
                  <p className="text-[11px] text-slate-500">
                    {new Date(item.timestamp).toLocaleTimeString()} • {item.status}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}