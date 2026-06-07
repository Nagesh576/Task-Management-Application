import { create } from 'zustand';
import api from '../utils/api';

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  token?: string;
}

interface AuthState {
  user: UserProfile | null;
  users: UserProfile[]; // All members of the workspace
  loading: boolean;
  error: string | null;
  register: (name: string, email: string, password: string, role?: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (name: string, email: string, password?: string) => Promise<boolean>;
  forgotPassword: (email: string) => Promise<{ message: string; token?: string }>;
  resetPassword: (token: string, password: string) => Promise<boolean>;
  fetchUsers: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Get initial user from local storage
  const getInitialUser = (): UserProfile | null => {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      try {
        return JSON.parse(userJson);
      } catch (e) {
        return null;
      }
    }
    return null;
  };

  return {
    user: getInitialUser(),
    users: [],
    loading: false,
    error: null,

    clearError: () => set({ error: null }),

    register: async (name, email, password, role) => {
      set({ loading: true, error: null });
      try {
        const response = await api.post('/api/auth/register', { name, email, password, role });
        const userData = response.data;
        
        localStorage.setItem('user', JSON.stringify(userData));
        set({ user: userData, loading: false });
        return true;
      } catch (err: any) {
        set({
          error: err.response?.data?.message || 'Registration failed',
          loading: false,
        });
        return false;
      }
    },

    login: async (email, password) => {
      set({ loading: true, error: null });
      try {
        const response = await api.post('/api/auth/login', { email, password });
        const userData = response.data;

        localStorage.setItem('user', JSON.stringify(userData));
        set({ user: userData, loading: false });
        return true;
      } catch (err: any) {
        set({
          error: err.response?.data?.message || 'Login failed',
          loading: false,
        });
        return false;
      }
    },

    logout: async () => {
      set({ loading: true });
      try {
        await api.post('/api/auth/logout');
      } catch (err) {
        console.error('Logout request failed on server, continuing local logout', err);
      } finally {
        localStorage.removeItem('user');
        set({ user: null, users: [], loading: false, error: null });
      }
    },

    updateProfile: async (name, email, password) => {
      set({ loading: true, error: null });
      try {
        const response = await api.put('/api/auth/profile', { name, email, password });
        const updatedUser = response.data;
        
        // Merge token from existing user if it's not returned
        const currentUser = get().user;
        const newUserState = {
          ...updatedUser,
          token: currentUser?.token || updatedUser.token,
        };

        localStorage.setItem('user', JSON.stringify(newUserState));
        set({ user: newUserState, loading: false });
        return true;
      } catch (err: any) {
        set({
          error: err.response?.data?.message || 'Profile update failed',
          loading: false,
        });
        return false;
      }
    },

    forgotPassword: async (email) => {
      set({ loading: true, error: null });
      try {
        const response = await api.post('/api/auth/forgot-password', { email });
        set({ loading: false });
        return response.data;
      } catch (err: any) {
        set({
          error: err.response?.data?.message || 'Forgot password failed',
          loading: false,
        });
        throw err;
      }
    },

    resetPassword: async (token, password) => {
      set({ loading: true, error: null });
      try {
        await api.post('/api/auth/reset-password', { token, password });
        set({ loading: false });
        return true;
      } catch (err: any) {
        set({
          error: err.response?.data?.message || 'Password reset failed',
          loading: false,
        });
        return false;
      }
    },

    fetchUsers: async () => {
      try {
        const response = await api.get('/api/auth/users');
        set({ users: response.data });
      } catch (err: any) {
        console.error('Failed to fetch workspace users:', err);
      }
    },
  };
});
