import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Layers, 
  CheckSquare, 
  Zap, 
  BarChart3, 
  ShieldCheck, 
  Users, 
  ArrowRight,
  Sparkles,
  GitBranch
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export const LandingPage: React.FC = () => {
  const { user } = useAuthStore();

  const features = [
    {
      icon: CheckSquare,
      title: 'Intuitive Kanban Boards',
      desc: 'Organize tasks visually with full drag-and-drop boards. Move tasks smoothly between columns as work progresses.',
      color: 'bg-violet-500/10 text-violet-600 dark:text-violet-400'
    },
    {
      icon: Zap,
      title: 'Real-Time Syncing',
      desc: 'Collaborate live with your team. Updates to task status, assignments, and creations synchronize instantly across all devices.',
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
    },
    {
      icon: BarChart3,
      title: 'Analytics Dashboard',
      desc: 'Gain deep insights into project speeds. Track pending, completed, and overdue tasks with automated charts and analytics.',
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
    },
    {
      icon: Users,
      title: 'Team Assignments',
      desc: 'Delegate tasks, set due dates, and update priorities instantly. Keep everyone on the same page with clear ownership.',
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
    },
    {
      icon: ShieldCheck,
      title: 'Secure Access & Roles',
      desc: 'Protect data with robust JWT-based credentials and role-based actions. Grant admins deletion control while keeping user spaces fluid.',
      color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
    },
    {
      icon: GitBranch,
      title: 'Collaborative Feed',
      desc: 'Keep log histories of all task adjustments. Review recent workspace changes dynamically on a central dashboard timeline.',
      color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Header / Navbar */}
      <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/40">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
            <Layers size={20} />
          </div>
          <span className="font-semibold text-lg font-outfit tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 dark:from-indigo-400 dark:via-violet-400 dark:to-cyan-400">
            SynapseTask
          </span>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <Link 
              to="/dashboard" 
              className="px-5 py-2.5 rounded-xl font-medium text-sm text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md active:scale-95 flex items-center gap-2"
            >
              Go to Workspace
              <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              <Link 
                to="/login" 
                className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                Log In
              </Link>
              <Link 
                to="/register" 
                className="px-4 py-2 rounded-xl font-medium text-sm text-white bg-indigo-600 hover:bg-indigo-500 shadow-md active:scale-95 transition-all"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative max-w-7xl mx-auto px-6 pt-16 pb-20 text-center overflow-hidden">
        {/* Background gradient decorative blur blobs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-cyan-500/5 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 animate-pulse">
            <Sparkles size={12} />
            The Ultimate Workspace Orchestrator
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight font-outfit leading-[1.1] text-slate-900 dark:text-white">
            Organize Tasks.<br />
            Collaborate <span className="gradient-text">In Real-Time</span>.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-light">
            Bring your team together with SynapseTask. Manage boards, track metric updates, and execute projects on a unified SaaS-style dashboard.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              <Link 
                to="/dashboard" 
                className="w-full sm:w-auto px-8 py-4 rounded-2xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-lg hover:shadow-indigo-500/10 active:scale-95 flex items-center justify-center gap-2"
              >
                Launch Workspace
                <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link 
                  to="/register" 
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-lg hover:shadow-indigo-500/10 active:scale-95 flex items-center justify-center gap-2"
                >
                  Start Organizing Free
                  <ArrowRight size={18} />
                </Link>
                <Link 
                  to="/login" 
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all active:scale-95 text-slate-800 dark:text-slate-200"
                >
                  Schedule Demo
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Dashboard Mockup Display */}
        <div className="mt-16 max-w-5xl mx-auto p-2 rounded-3xl bg-slate-200/50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800/40 shadow-2xl relative">
          <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200/80 dark:border-slate-800/50 bg-slate-900 aspect-[16/9] flex flex-col">
            {/* Fake browser bar */}
            <div className="h-10 bg-slate-950 px-4 flex items-center gap-2 border-b border-slate-800/40">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <div className="mx-auto bg-slate-900 rounded-md text-[10px] text-slate-500 py-1 px-20 border border-slate-800/50 font-mono font-light select-none">
                https://synapsetask.io/workspace
              </div>
            </div>
            
            {/* Fake layout representation */}
            <div className="flex-1 flex bg-slate-950 text-left p-6 font-mono text-[10px] text-slate-400 overflow-hidden select-none">
              {/* Fake Sidebar */}
              <div className="w-1/4 border-r border-slate-900 pr-6 space-y-4 hidden md:block">
                <div className="h-4 bg-slate-900 rounded-md w-3/4" />
                <div className="space-y-2 pt-4">
                  <div className="h-3 bg-indigo-900/40 text-indigo-400 rounded-md w-full px-2 py-1 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" /> Dashboard
                  </div>
                  <div className="h-3 bg-slate-900/50 rounded-md w-5/6" />
                  <div className="h-3 bg-slate-900/50 rounded-md w-4/5" />
                  <div className="h-3 bg-slate-900/50 rounded-md w-11/12" />
                </div>
              </div>

              {/* Fake Dashboard */}
              <div className="flex-1 pl-6 space-y-6">
                <div className="flex justify-between items-center">
                  <div className="h-6 bg-slate-900 rounded-md w-1/3" />
                  <div className="h-6 bg-indigo-600 rounded-md w-20" />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/40 space-y-2">
                    <div className="h-3 bg-slate-800 rounded-md w-1/2" />
                    <div className="h-6 bg-slate-900 rounded-md w-1/4" />
                  </div>
                  <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/40 space-y-2">
                    <div className="h-3 bg-slate-800 rounded-md w-1/2" />
                    <div className="h-6 bg-slate-900 rounded-md w-1/4" />
                  </div>
                  <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/40 space-y-2">
                    <div className="h-3 bg-slate-800 rounded-md w-1/2" />
                    <div className="h-6 bg-slate-900 rounded-md w-1/4" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 flex-1">
                  <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/20 h-32 flex flex-col justify-end">
                    <div className="flex gap-2 items-end justify-between h-full pt-4">
                      <div className="bg-indigo-600/60 w-6 h-[40%]" />
                      <div className="bg-indigo-600/70 w-6 h-[60%]" />
                      <div className="bg-indigo-600/90 w-6 h-[90%]" />
                      <div className="bg-indigo-600 w-6 h-[75%]" />
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/20 h-32 space-y-2">
                    <div className="h-3 bg-slate-800 rounded-md w-3/4" />
                    <div className="h-2 bg-slate-900 rounded-md w-full" />
                    <div className="h-2 bg-slate-900 rounded-md w-5/6" />
                    <div className="h-2 bg-slate-900 rounded-md w-4/5" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 bg-gradient-to-tr from-indigo-500 to-purple-600 text-white rounded-2xl p-4 font-outfit shadow-xl hidden sm:flex items-center gap-3 border border-indigo-400/30">
            <Zap size={24} className="fill-white" />
            <div className="text-left text-xs font-medium">
              <p className="font-bold text-sm">Instant Synchronization</p>
              <p className="opacity-90">WebSockets operational</p>
            </div>
          </div>
        </div>
      </header>

      {/* Features Grid */}
      <section className="bg-slate-100/50 dark:bg-slate-900/40 py-24 border-y border-slate-200/40 dark:border-slate-800/40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl font-extrabold font-outfit sm:text-4xl text-slate-900 dark:text-white">
              SaaS Solutions for High-Velocity Teams
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-light">
              Everything you need to assign, track, and complete tasks collaboratively, backed by premium modern technologies.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, index) => {
              const Icon = feat.icon;
              return (
                <div 
                  key={index} 
                  className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 glass-card space-y-4 hover:translate-y-[-4px] hover:shadow-md transition-all duration-300"
                >
                  <div className={`p-3 rounded-xl w-fit ${feat.color}`}>
                    <Icon size={22} />
                  </div>
                  <h3 className="text-lg font-semibold font-outfit text-slate-900 dark:text-white">{feat.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-light">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tech Stack Banner */}
      <section className="py-20 text-center max-w-7xl mx-auto px-6">
        <h3 className="text-sm font-semibold tracking-wider text-slate-400 uppercase font-outfit mb-8">
          Built Using Modern Full-Stack Technologies
        </h3>
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60">
          <span className="font-outfit font-bold text-lg">React 19 + Vite</span>
          <span className="font-outfit font-bold text-lg">TypeScript</span>
          <span className="font-outfit font-bold text-lg">Tailwind CSS v4</span>
          <span className="font-outfit font-bold text-lg">Node.js + Express</span>
          <span className="font-outfit font-bold text-lg">MongoDB + Mongoose</span>
          <span className="font-outfit font-bold text-lg">Socket.io</span>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/30 dark:border-slate-800/30 py-8 text-center text-slate-400 text-xs">
        <p>© 2026 SynapseTask. Developed for production workspaces. All rights reserved.</p>
      </footer>
    </div>
  );
};
