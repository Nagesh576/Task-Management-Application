import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, Mail, KeyRound, User, Users, AlertCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export const RegisterPage: React.FC = () => {
  const { register, error, clearError, loading, user } = useAuthStore();
  const navigate = useNavigate();

  // Redirect if user logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
    return () => clearError();
  }, [user, navigate, clearError]);

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data: any) => {
    const success = await register(data.name, data.email, data.password, data.role);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-6 relative overflow-hidden transition-colors duration-300">
      {/* Decorative background blobs */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-md relative z-10 space-y-6">
        {/* Brand logo */}
        <Link to="/" className="flex items-center gap-2 justify-center group mb-4">
          <div className="p-1.5 rounded-lg bg-indigo-600 text-white group-hover:scale-110 transition-transform">
            <Layers size={22} />
          </div>
          <span className="font-bold text-2xl font-outfit tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-cyan-500 dark:from-indigo-400 dark:to-cyan-400">
            SynapseTask
          </span>
        </Link>

        {/* Register panel */}
        <div className="p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 glass-card">
          <div className="mb-6">
            <h2 className="text-xl font-bold font-outfit text-slate-900 dark:text-white">Create Workspace Account</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-light">Register to start managing and syncing tasks live</p>
          </div>

          {/* Error alerts */}
          {error && (
            <div className="p-3 mb-6 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40 text-rose-600 dark:text-rose-400 text-xs flex gap-2 items-start">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  {...formRegister('name', { required: 'Name is required' })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 transition-all text-slate-800 dark:text-slate-100"
                  placeholder="John Doe"
                />
              </div>
              {errors.name && (
                <p className="text-[10px] text-rose-500 mt-1">{errors.name.message as string}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="email"
                  {...formRegister('email', { 
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email address' }
                  })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 transition-all text-slate-800 dark:text-slate-100"
                  placeholder="john@example.com"
                />
              </div>
              {errors.email && (
                <p className="text-[10px] text-rose-500 mt-1">{errors.email.message as string}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Password</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="password"
                  {...formRegister('password', { 
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' }
                  })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 transition-all text-slate-800 dark:text-slate-100"
                  placeholder="••••••••"
                />
              </div>
              {errors.password && (
                <p className="text-[10px] text-rose-500 mt-1">{errors.password.message as string}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Workspace Role</label>
              <div className="relative">
                <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <select
                  {...formRegister('role')}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 transition-all text-slate-800 dark:text-slate-100 appearance-none cursor-pointer"
                >
                  <option value="user" className="text-slate-800">User (Standard Workspace Access)</option>
                  <option value="admin" className="text-slate-800">Admin (Delete & Control Privileges)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 gradient-btn disabled:opacity-50 disabled:cursor-not-allowed select-none"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : 'Register Account'}
            </button>
          </form>

          <div className="text-center pt-2 text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
              Log in instead
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
