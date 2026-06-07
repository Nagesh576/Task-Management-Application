import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import api from '../utils/api';
import type { UserProfile } from './useAuthStore';

export interface TaskType {
  _id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'To Do' | 'In Progress' | 'Completed';
  dueDate: string | null;
  assignedTo: UserProfile | null;
  createdBy: UserProfile;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  summary: {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    overdueTasks: number;
  };
  priorityDistribution: { name: string; value: number; color: string }[];
  statusDistribution: { name: string; value: number; color: string }[];
  recentActivities: {
    id: string;
    title: string;
    action: 'created' | 'updated' | 'completed';
    user: string;
    date: string;
  }[];
}

export interface NotificationType {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  userId?: string;
  taskId?: string;
  createdAt: string | Date;
  read?: boolean;
}

interface TaskState {
  tasks: TaskType[];
  stats: DashboardStats | null;
  notifications: NotificationType[];
  loading: boolean;
  statsLoading: boolean;
  error: string | null;
  
  // Search & Filter State
  searchQuery: string;
  statusFilter: string;
  priorityFilter: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  
  setSearchQuery: (query: string) => void;
  setStatusFilter: (filter: string) => void;
  setPriorityFilter: (filter: string) => void;
  setSorting: (field: string, order: 'asc' | 'desc') => void;
  
  // CRUD Actions
  fetchTasks: () => Promise<void>;
  fetchStats: () => Promise<void>;
  createTask: (taskData: Partial<TaskType>) => Promise<boolean>;
  updateTask: (id: string, taskData: Partial<TaskType>) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  
  // Notification Actions
  addLocalNotification: (notification: NotificationType) => void;
  markNotificationAsRead: (id: string) => void;
  clearNotifications: () => void;

  // Real-Time Socket Connection
  initializeSocket: (user: UserProfile) => void;
  disconnectSocket: () => void;
}

let socketInstance: Socket | null = null;

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  stats: null,
  notifications: [],
  loading: false,
  statsLoading: false,
  error: null,
  
  searchQuery: '',
  statusFilter: '',
  priorityFilter: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',

  setSearchQuery: (searchQuery) => {
    set({ searchQuery });
    get().fetchTasks();
  },
  setStatusFilter: (statusFilter) => {
    set({ statusFilter });
    get().fetchTasks();
  },
  setPriorityFilter: (priorityFilter) => {
    set({ priorityFilter });
    get().fetchTasks();
  },
  setSorting: (sortBy, sortOrder) => {
    set({ sortBy, sortOrder });
    get().fetchTasks();
  },

  fetchTasks: async () => {
    set({ loading: true, error: null });
    try {
      const { searchQuery, statusFilter, priorityFilter, sortBy, sortOrder } = get();
      
      // Build query string
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter) params.append('status', statusFilter);
      if (priorityFilter) params.append('priority', priorityFilter);
      if (sortBy) params.append('sortBy', sortBy);
      if (sortOrder) params.append('order', sortOrder);

      const response = await api.get(`/api/tasks?${params.toString()}`);
      set({ tasks: response.data, loading: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || 'Failed to fetch tasks',
        loading: false,
      });
    }
  },

  fetchStats: async () => {
    set({ statsLoading: true });
    try {
      const response = await api.get('/api/dashboard/stats');
      set({ stats: response.data, statsLoading: false });
    } catch (err: any) {
      console.error('Failed to fetch dashboard statistics:', err);
      set({ statsLoading: false });
    }
  },

  createTask: async (taskData) => {
    try {
      await api.post('/api/tasks', taskData);
      // Let Socket.io handle task list syncing globally
      return true;
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to create task' });
      return false;
    }
  },

  updateTask: async (id, taskData) => {
    try {
      await api.put(`/api/tasks/${id}`, taskData);
      // Let Socket.io handle task list syncing globally
      return true;
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to update task' });
      return false;
    }
  },

  deleteTask: async (id) => {
    try {
      await api.delete(`/api/tasks/${id}`);
      // Let Socket.io handle deletion syncing globally
      return true;
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to delete task' });
      return false;
    }
  },

  addLocalNotification: (notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
    }));
  },

  markNotificationAsRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  },

  clearNotifications: () => set({ notifications: [] }),

  initializeSocket: (user) => {
    if (socketInstance) return;

    const apiUrl = (import.meta.env.VITE_API_URL as string) || 'http://localhost:5000';
    const socket = io(apiUrl);
    socketInstance = socket;

    socket.on('connect', () => {
      console.log('Connected to WebSocket server');
      socket.emit('join', user._id);
    });

    // Real-Time task syncing
    socket.on('task:created', (newTask: TaskType) => {
      set((state) => {
        // Prevent duplicate appending
        if (state.tasks.some((t) => t._id === newTask._id)) return {};
        return { tasks: [newTask, ...state.tasks] };
      });
      // Refresh statistics if stats are loaded
      get().fetchStats();
    });

    socket.on('task:updated', (updatedTask: TaskType) => {
      set((state) => ({
        tasks: state.tasks.map((t) => (t._id === updatedTask._id ? updatedTask : t)),
      }));
      get().fetchStats();
    });

    socket.on('task:deleted', (deletedId: string) => {
      set((state) => ({
        tasks: state.tasks.filter((t) => t._id !== deletedId),
      }));
      get().fetchStats();
    });

    // Handle targeted notifications
    socket.on('notification', (notif: NotificationType) => {
      // Check if notification belongs to the active user
      if (notif.userId && notif.userId.toString() === user._id.toString()) {
        get().addLocalNotification({
          ...notif,
          read: false,
        });

        // Trigger native alert sounds or customized browser toasts if needed
        console.log('Received notification alert:', notif.message);
      }
    });
  },

  disconnectSocket: () => {
    if (socketInstance) {
      socketInstance.disconnect();
      socketInstance = null;
      console.log('Disconnected from WebSocket server');
    }
  },
}));
