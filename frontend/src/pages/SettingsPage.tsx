import React, { useState } from 'react';
import { 
  Sun, 
  Moon, 
  Bell, 
  Wifi, 
  Database 
} from 'lucide-react';
import { useThemeStore } from '../store/useThemeStore';

export const SettingsPage: React.FC = () => {
  const { theme, toggleTheme } = useThemeStore();
  
  // Mock Settings States for realistic workspace configurations
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [browserAlerts, setBrowserAlerts] = useState(true);
  const [audioSounds, setAudioSounds] = useState(false);

  const clearAppCache = () => {
    if (window.confirm('Reset local application settings? This clears unread alerts and cached drafts.')) {
      // Clear key items
      const user = localStorage.getItem('user');
      localStorage.clear();
      if (user) {
        localStorage.setItem('user', user); // keep session open
      }
      alert('Local workspace caches cleared!');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-2xl mx-auto w-full">
      <div>
        <h1 className="text-2xl font-bold font-outfit text-slate-800 dark:text-white">Workspace Settings</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-light mt-0.5">Customize interface preferences, notification triggers, and active widgets</p>
      </div>

      <div className="space-y-6">
        
        {/* Theme Preferences */}
        <div className="p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 glass-card space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850/50 pb-3">
            <Sun size={16} className="text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200 font-outfit">Interface Mode</h3>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-350">Toggle Dark Mode</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-light mt-0.5">Toggle default layout appearance between light and dark modes</p>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:scale-105 active:scale-95 transition-all"
            >
              {theme === 'light' ? (
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <Moon size={16} />
                  <span>Dark Mode</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <Sun size={16} />
                  <span>Light Mode</span>
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Notifications Preferences */}
        <div className="p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 glass-card space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850/50 pb-3">
            <Bell size={16} className="text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200 font-outfit">Real-Time Alerts</h3>
          </div>
          
          <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-850/30">
            {/* Browser Notifications */}
            <div className="flex items-center justify-between pt-2">
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-350">Browser Push Alerts</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-light mt-0.5">Receive top screen banners when team members assign tasks</p>
              </div>
              <input
                type="checkbox"
                checked={browserAlerts}
                onChange={() => setBrowserAlerts(!browserAlerts)}
                className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
              />
            </div>

            {/* Email Digests */}
            <div className="flex items-center justify-between pt-4">
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-355">Email Status Digest</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-light mt-0.5">Send a daily overview of pending duties and overdue tasks</p>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={() => setEmailAlerts(!emailAlerts)}
                className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
              />
            </div>

            {/* Audio Alerts */}
            <div className="flex items-center justify-between pt-4">
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-350">Chime Alert Sounds</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-light mt-0.5">Play a notification chime when tasks are drag-dropped</p>
              </div>
              <input
                type="checkbox"
                checked={audioSounds}
                onChange={() => setAudioSounds(!audioSounds)}
                className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* System & Operations */}
        <div className="p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 glass-card space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850/50 pb-3">
            <Database size={16} className="text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200 font-outfit">Developer & Data Tools</h3>
          </div>
          
          <div className="space-y-4">
            {/* System Status Connection */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Wifi size={16} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-350">Server WebSockets Connectivity</p>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">Online - Synced to local backend</p>
                </div>
              </div>
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
            </div>

            {/* Clear cache */}
            <div className="flex items-center justify-between pt-2">
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-355">Clear Application Cache</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-light mt-0.5">Erase discussion feed drafts and search indexes saved locally</p>
              </div>
              <button
                onClick={clearAppCache}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 text-xs font-semibold transition-colors"
              >
                Clear Cache
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
