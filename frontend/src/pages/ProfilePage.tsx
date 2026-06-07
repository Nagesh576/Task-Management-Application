import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Mail, Shield, KeyRound, Loader2, Check, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, loading, error, clearError } = useAuthStore();
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      password: '',
    },
  });

  const onSubmit = async (data: any) => {
    setSuccessMsg('');
    clearError();
    
    const payload: { name: string; email: string; password?: string } = {
      name: data.name,
      email: data.email,
    };
    
    if (data.password.trim() !== '') {
      payload.password = data.password;
    }

    const success = await updateProfile(payload.name, payload.email, payload.password);
    if (success) {
      setSuccessMsg('Profile information updated successfully!');
      setValue('password', ''); // Clear password input field after success
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-2xl mx-auto w-full">
      <div>
        <h1 className="text-2xl font-bold font-outfit text-slate-800 dark:text-white">Account Profile</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-light mt-0.5">Manage your workspace identity and credentials</p>
      </div>

      <div className="p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 glass-card space-y-6">
        
        {/* Profile Card Header */}
        <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-850/50 pb-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-bold text-2xl flex items-center justify-center font-outfit uppercase">
            {user?.name ? user.name.substring(0, 2) : 'US'}
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-850 dark:text-white">{user?.name}</h3>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500 dark:text-slate-400">
              <Shield size={14} className="text-slate-450" />
              <span className="capitalize font-medium">{user?.role} Workspace Privilege</span>
            </div>
          </div>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40 text-rose-600 dark:text-rose-400 text-xs flex gap-2 items-start">
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400 text-xs flex gap-2 items-start">
            <Check size={16} className="flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Edit Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-450" size={16} />
              <input
                type="text"
                {...register('name', { required: 'Name is required' })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 text-slate-800 dark:text-white"
                placeholder="Full Name"
              />
            </div>
            {errors.name && (
              <p className="text-[10px] text-rose-500 mt-0.5">{errors.name.message as string}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-450" size={16} />
              <input
                type="email"
                {...register('email', { 
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email address' }
                })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 text-slate-800 dark:text-white"
                placeholder="you@example.com"
              />
            </div>
            {errors.email && (
              <p className="text-[10px] text-rose-500 mt-0.5">{errors.email.message as string}</p>
            )}
          </div>

          {/* Password (Optional) */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Change Password (Leave blank to keep current)</label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-450" size={16} />
              <input
                type="password"
                {...register('password', { 
                  minLength: { value: 6, message: 'New password must be at least 6 characters' }
                })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 text-slate-850 dark:text-white"
                placeholder="••••••••"
              />
            </div>
            {errors.password && (
              <p className="text-[10px] text-rose-500 mt-0.5">{errors.password.message as string}</p>
            )}
          </div>

          {/* Save Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 text-xs font-semibold gradient-btn rounded-xl flex items-center gap-1.5 disabled:opacity-50"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : 'Save Profile Changes'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
