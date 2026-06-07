import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, KeyRound, Mail, AlertCircle, ArrowLeft, Loader2, Check } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

type AuthViewMode = 'login' | 'forgot' | 'reset';

export const LoginPage: React.FC = () => {
  const { login, forgotPassword, resetPassword, error, clearError, loading, user } = useAuthStore();
  const [viewMode, setViewMode] = useState<AuthViewMode>('login');
  const [resetTokenFromConsole, setResetTokenFromConsole] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
    return () => clearError();
  }, [user, navigate, clearError]);

  // React Hook Forms
  const { register: registerLogin, handleSubmit: handleLoginSubmit, formState: { errors: loginErrors } } = useForm();
  const { register: registerForgot, handleSubmit: handleForgotSubmit, formState: { errors: forgotErrors } } = useForm();
  const { register: registerReset, handleSubmit: handleResetSubmit, formState: { errors: resetErrors } } = useForm();

  // Submit handlers
  const onLogin = async (data: any) => {
    const success = await login(data.email, data.password);
    if (success) {
      navigate('/dashboard');
    }
  };

  const onForgot = async (data: any) => {
    try {
      setSuccessMsg('');
      const res = await forgotPassword(data.email);
      setSuccessMsg(res.message);
      // For local testing convenience, if a token was returned directly, pre-fill it for the user
      if (res.token) {
        setResetTokenFromConsole(res.token);
      }
      setViewMode('reset');
    } catch (e) {
      // handled by store error
    }
  };

  const onReset = async (data: any) => {
    const success = await resetPassword(data.token, data.password);
    if (success) {
      setSuccessMsg('Password reset successfully! You can now log in.');
      setViewMode('login');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-6 relative overflow-hidden transition-colors duration-300">
      {/* Decorative gradients */}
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

        {/* Form panel */}
        <div className="p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 glass-card">
          
          {/* Error Message Box */}
          {error && (
            <div className="p-3 mb-6 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40 text-rose-600 dark:text-rose-400 text-xs flex gap-2 items-start">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Success Message Box */}
          {successMsg && (
            <div className="p-3 mb-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400 text-xs flex gap-2 items-start">
              <Check size={16} className="flex-shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* 1. Login View Mode */}
          {viewMode === 'login' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold font-outfit text-slate-900 dark:text-white">Welcome Back</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-light">Login to access your active workspace</p>
              </div>

              <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="email"
                      {...registerLogin('email', { 
                        required: 'Email is required',
                        pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email address' }
                      })}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 transition-all text-slate-800 dark:text-slate-100"
                      placeholder="you@example.com"
                    />
                  </div>
                  {loginErrors.email && (
                    <p className="text-[10px] text-rose-500 mt-1">{loginErrors.email.message as string}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        clearError();
                        setViewMode('forgot');
                      }}
                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="password"
                      {...registerLogin('password', { required: 'Password is required' })}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 transition-all text-slate-800 dark:text-slate-100"
                      placeholder="••••••••"
                    />
                  </div>
                  {loginErrors.password && (
                    <p className="text-[10px] text-rose-500 mt-1">{loginErrors.password.message as string}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 mt-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 gradient-btn disabled:opacity-50 disabled:cursor-not-allowed select-none"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : 'Log In'}
                </button>
              </form>

              <div className="text-center pt-2 text-xs text-slate-500">
                Don't have an account?{' '}
                <Link to="/register" className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                  Sign up free
                </Link>
              </div>
            </div>
          )}

          {/* 2. Forgot Password View Mode */}
          {viewMode === 'forgot' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearError();
                    setViewMode('login');
                  }}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                >
                  <ArrowLeft size={16} />
                </button>
                <span className="text-xs text-slate-500 font-medium font-outfit uppercase tracking-wider">Back to login</span>
              </div>

              <div>
                <h2 className="text-xl font-bold font-outfit text-slate-900 dark:text-white">Recover Password</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-light">
                  Enter your email. A reset token code will be logged directly to the server console.
                </p>
              </div>

              <form onSubmit={handleForgotSubmit(onForgot)} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="email"
                      {...registerForgot('email', { 
                        required: 'Email is required',
                        pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email address' }
                      })}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 transition-all text-slate-800 dark:text-slate-100"
                      placeholder="you@example.com"
                    />
                  </div>
                  {forgotErrors.email && (
                    <p className="text-[10px] text-rose-500 mt-1">{forgotErrors.email.message as string}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 gradient-btn disabled:opacity-50 select-none"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : 'Generate Reset Token'}
                </button>
              </form>
            </div>
          )}

          {/* 3. Reset Password View Mode */}
          {viewMode === 'reset' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearError();
                    setViewMode('forgot');
                  }}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                >
                  <ArrowLeft size={16} />
                </button>
                <span className="text-xs text-slate-500 font-medium font-outfit uppercase tracking-wider">Back to Request</span>
              </div>

              <div>
                <h2 className="text-xl font-bold font-outfit text-slate-900 dark:text-white">Define New Password</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-light">
                  Paste the generated token (printed in Node console or response) and write a new secure password.
                </p>
              </div>

              <form onSubmit={handleResetSubmit(onReset)} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Reset Token</label>
                  <input
                    type="text"
                    defaultValue={resetTokenFromConsole}
                    {...registerReset('token', { required: 'Reset Token is required' })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 transition-all text-slate-800 dark:text-slate-100 font-mono"
                    placeholder="eyJhbGciOi..."
                  />
                  {resetErrors.token && (
                    <p className="text-[10px] text-rose-500 mt-1">{resetErrors.token.message as string}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">New Password</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="password"
                      {...registerReset('password', { 
                        required: 'New Password is required',
                        minLength: { value: 6, message: 'Password must be at least 6 characters' }
                      })}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 transition-all text-slate-800 dark:text-slate-100"
                      placeholder="••••••••"
                    />
                  </div>
                  {resetErrors.password && (
                    <p className="text-[10px] text-rose-500 mt-1">{resetErrors.password.message as string}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 gradient-btn disabled:opacity-50 select-none"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : 'Apply New Password'}
                </button>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
