import React, { useState } from 'react';
import { 
  Bell, 
  Sun, 
  Moon, 
  Menu,
  CheckCircle,
  AlertTriangle,
  Info,
  Trash2
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { useTaskStore } from '../store/useTaskStore';
import type { NotificationType } from '../store/useTaskStore';
import { AnimatePresence, motion } from 'framer-motion';

interface NavbarProps {
  onMenuToggle: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuToggle }) => {
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { notifications, markNotificationAsRead, clearNotifications } = useTaskStore();
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: NotificationType['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="text-emerald-500 flex-shrink-0" size={16} />;
      case 'warning':
        return <AlertTriangle className="text-amber-500 flex-shrink-0" size={16} />;
      default:
        return <Info className="text-blue-500 flex-shrink-0" size={16} />;
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 h-16 border-b glass-panel border-slate-200/50 dark:border-slate-800/50">
      {/* Left section: Hamburger & Page Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu size={20} />
        </button>
        <h2 className="font-semibold text-lg text-slate-800 dark:text-slate-200 font-outfit hidden sm:block">
          Workspace
        </h2>
      </div>

      {/* Right section: Theme Toggle, Notifications, Profile */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100/70 dark:hover:bg-slate-900/70 transition-all active:scale-95"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        {/* Notifications Dropdown Container */}
        <div className="relative">
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className={`p-2 rounded-xl text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100/70 dark:hover:bg-slate-900/70 transition-all active:scale-95 relative
              ${showNotifDropdown ? 'text-indigo-600 dark:text-indigo-400 bg-slate-100/70 dark:bg-slate-900/70' : ''}`}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          <AnimatePresence>
            {showNotifDropdown && (
              <>
                {/* Click outside overlay */}
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowNotifDropdown(false)} 
                />

                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-80 z-20 rounded-2xl border glass-modal shadow-xl py-2 overflow-hidden border-slate-200/60 dark:border-slate-800/60"
                >
                  {/* Dropdown Header */}
                  <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200/40 dark:border-slate-800/40">
                    <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">Notifications</span>
                    {notifications.length > 0 && (
                      <button
                        onClick={() => clearNotifications()}
                        className="text-xs text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 font-medium transition-colors"
                      >
                        <Trash2 size={12} />
                        Clear All
                      </button>
                    )}
                  </div>

                  {/* Dropdown Items */}
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                        <Bell className="text-slate-300 dark:text-slate-700 mb-2" size={32} />
                        <p className="text-xs text-slate-500 dark:text-slate-400">All caught up! No notifications yet.</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                        {notifications.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => {
                              markNotificationAsRead(notif.id);
                              // Close dropdown
                              setShowNotifDropdown(false);
                            }}
                            className={`flex gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900/40 cursor-pointer transition-colors
                              ${!notif.read ? 'bg-indigo-50/20 dark:bg-indigo-950/10' : ''}`}
                          >
                            {getNotificationIcon(notif.type)}
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs text-slate-700 dark:text-slate-300 leading-normal
                                ${!notif.read ? 'font-medium text-slate-900 dark:text-white' : ''}`}>
                                {notif.message}
                              </p>
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
                                {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            {!notif.read && (
                              <div className="h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 flex-shrink-0 mt-1" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Vertical Separator */}
        <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800" />

        {/* User profile identifier */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 hidden md:block">
            {user?.name}
          </span>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-medium text-xs flex items-center justify-center uppercase select-none">
            {user?.name ? user.name.substring(0, 2) : 'US'}
          </div>
        </div>
      </div>
    </header>
  );
};
