import { create } from 'zustand';
import { persist } from 'zustand/middleware';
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
  setDarkMode: (darkMode: boolean) => void;
  toggleDarkMode: () => void;
  addNotification: (event: WsNotificationEvent) => void;
  markAllNotificationsRead: () => void;
}

function applyDarkClass(enabled: boolean) {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', enabled);
  }
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      darkMode: false,
      notifications: [],
      setUser: (user) => set({ user }),
      setDarkMode: (darkMode) => {
        applyDarkClass(darkMode);
        set({ darkMode });
      },
      toggleDarkMode: () =>
        set((state) => {
          const next = !state.darkMode;
          applyDarkClass(next);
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
    }),
    {
      name: 'uce-reserve-ui-storage',
      partialize: (state) => ({ darkMode: state.darkMode }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyDarkClass(state.darkMode);
        }
      },
    }
  )
);
