import { create } from 'zustand';
import { UserDTO, WsNotificationEvent } from '@/types/api';

interface NotificationItem {
  id: string;
  message: string;
  status: string;
  timestamp: string;
  read: boolean;
}

interface AppState {
  user: UserDTO | null;
  darkMode: boolean;
  notifications: NotificationItem[];
  setUser: (user: UserDTO | null) => void;
  toggleDarkMode: () => void;
  addNotification: (event: WsNotificationEvent) => void;
  markAllNotificationsRead: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  darkMode: false,
  notifications: [],
  setUser: (user) => set({ user }),
  toggleDarkMode: () =>
    set((state) => {
      const next = !state.darkMode;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next);
      }
      return { darkMode: next };
    }),
  addNotification: (event) =>
    set((state) => ({
      notifications: [
        {
          id: `${event.payload.appointmentId}-${Date.now()}`,
          message: event.payload.message,
          status: event.payload.status,
          timestamp: event.payload.timestamp,
          read: false,
        },
        ...state.notifications,
      ],
    })),
  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),
}));