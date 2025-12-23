/**
 * Zustand State Management Store
 * 
 * Centralized state for user, courses, notifications, and UI state
 */

import { create } from 'zustand';

const useStore = create((set, get) => ({
  // User state
  user: null,
  token: null,
  isAuthenticated: false,

  // Courses state
  courses: [],
  enrolledCourses: [],
  courseLoading: false,

  // Notifications state
  notifications: [],
  unreadCount: 0,

  // UI state
  sidebarOpen: true,
  loading: false,

  // Leaderboard state
  leaderboard: [],
  userRank: null,

  // Resources state
  resources: [],
  pendingResources: [],

  // Events state
  events: [],

  // Actions
  setUser: (user, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    }
    set({ user, token, isAuthenticated: true });
  },

  clearUser: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    set({ user: null, token: null, isAuthenticated: false });
  },

  loadUser: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          set({ user, token, isAuthenticated: true });
          return { user, token };
        } catch (e) {
          get().clearUser();
        }
      }
    }
    return null;
  },

  setCourses: (courses) => set({ courses }),
  setEnrolledCourses: (enrolledCourses) => set({ enrolledCourses }),
  setCourseLoading: (loading) => set({ courseLoading: loading }),

  addNotification: (notification) => {
    const notifications = [notification, ...get().notifications];
    const unreadCount = notifications.filter(n => !n.read).length;
    set({ notifications, unreadCount });
  },

  markNotificationRead: (id) => {
    const notifications = get().notifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    );
    const unreadCount = notifications.filter(n => !n.read).length;
    set({ notifications, unreadCount });
  },

  markAllNotificationsRead: () => {
    const notifications = get().notifications.map(n => ({ ...n, read: true }));
    set({ notifications, unreadCount: 0 });
  },

  setNotifications: (notifications) => {
    const unreadCount = notifications.filter(n => !n.read).length;
    set({ notifications, unreadCount });
  },

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  setLeaderboard: (leaderboard, userRank) => set({ leaderboard, userRank }),
  setResources: (resources) => set({ resources }),
  setPendingResources: (pendingResources) => set({ pendingResources }),
  setEvents: (events) => set({ events }),

  updateUserPoints: (points) => {
    const user = get().user;
    if (user) {
      const updatedUser = { ...user, points };
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      set({ user: updatedUser });
    }
  },
}));

export default useStore;





