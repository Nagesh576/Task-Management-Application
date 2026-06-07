import React, { useEffect } from 'react';
import { 
  CheckSquare, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  History,
  TrendingUp,
  Loader2
} from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip,
  Legend
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { stats, fetchStats, statsLoading } = useTaskStore();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const cards = [
    {
      title: 'Total Tasks',
      value: stats?.summary?.totalTasks ?? 0,
      icon: CheckSquare,
      color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 border-indigo-100 dark:border-indigo-900/30'
    },
    {
      title: 'Completed',
      value: stats?.summary?.completedTasks ?? 0,
      icon: CheckCircle,
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/30'
    },
    {
      title: 'Pending Tasks',
      value: stats?.summary?.pendingTasks ?? 0,
      icon: Clock,
      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/30'
    },
    {
      title: 'Overdue Tasks',
      value: stats?.summary?.overdueTasks ?? 0,
      icon: AlertTriangle,
      color: stats?.summary?.overdueTasks && stats.summary.overdueTasks > 0
        ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/40 animate-pulse'
        : 'text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/30 border-slate-100 dark:border-slate-850/30'
    }
  ];

  if (statsLoading && !stats) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 size={36} className="animate-spin text-indigo-600 dark:text-indigo-400" />
      </div>
    );
  }

  // Format dates for activities
  const formatTimeAgo = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      
      {/* Upper header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-outfit text-slate-800 dark:text-white">Workspace Analytics</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-light mt-0.5">Real-time status updates and productivity trends</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 select-none">
          <TrendingUp size={14} />
          Sockets Live
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className={`p-5 rounded-2xl border glass-card flex items-center justify-between transition-transform duration-200 hover:scale-[1.02]`}>
              <div className="space-y-1">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-light">{card.title}</span>
                <p className="text-3xl font-extrabold font-outfit text-slate-800 dark:text-white">{card.value}</p>
              </div>
              <div className={`p-3.5 rounded-xl border ${card.color}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Status Distribution (Pie Chart) */}
        <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-850/30 glass-card space-y-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 font-outfit">Task Status Share</h3>
          <div className="h-64 flex justify-center items-center">
            {stats && stats.statusDistribution.some(s => s.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.statusDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {stats.statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '12px', 
                      background: 'rgba(30, 41, 59, 0.9)', 
                      border: 'none',
                      color: '#fff',
                      fontSize: '11px'
                    }} 
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-500">No task data available for statuses</p>
            )}
          </div>
        </div>

        {/* Priority Distribution (Bar Chart) */}
        <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-850/30 glass-card space-y-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 font-outfit">Task Priority Distribution</h3>
          <div className="h-64 flex justify-center items-center">
            {stats && stats.priorityDistribution.some(p => p.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.priorityDistribution} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(156, 163, 175, 0.05)' }}
                    contentStyle={{ 
                      borderRadius: '12px', 
                      background: 'rgba(30, 41, 59, 0.9)', 
                      border: 'none',
                      color: '#fff',
                      fontSize: '11px'
                    }} 
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {stats.priorityDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-500">No priority metrics logged yet</p>
            )}
          </div>
        </div>

      </div>

      {/* Activity timeline */}
      <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-850/30 glass-card space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200/20 dark:border-slate-850/30 pb-3">
          <History size={16} className="text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 font-outfit">Recent Activity Feed</h3>
        </div>
        
        {stats && stats.recentActivities.length > 0 ? (
          <div className="relative border-l border-slate-200 dark:border-slate-800 ml-3.5 pl-6 space-y-6 py-2">
            {stats.recentActivities.map((act, index) => {
              // Select timeline bullet color
              let bulletBg = 'bg-slate-400';
              if (act.action === 'created') bulletBg = 'bg-blue-500';
              if (act.action === 'completed') bulletBg = 'bg-emerald-500';
              if (act.action === 'updated') bulletBg = 'bg-amber-500';

              return (
                <div key={index} className="relative group">
                  {/* Bullet */}
                  <span className={`absolute left-[-30px] top-1.5 flex h-2 w-2 rounded-full ring-4 ring-white dark:ring-slate-900 ${bulletBg}`} />
                  
                  <div className="text-xs space-y-1">
                    <p className="text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-slate-900 dark:text-white capitalize">{act.user}</span>{' '}
                      {act.action === 'created' && 'created a new task'}
                      {act.action === 'completed' && 'completed the task'}
                      {act.action === 'updated' && 'updated task details'}
                      :{' '}
                      <span className="italic font-medium text-indigo-600 dark:text-indigo-400">"{act.title}"</span>
                    </p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                      {formatTimeAgo(act.date)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-500 text-center py-6">No recent work has been logged in this workspace</p>
        )}
      </div>

    </div>
  );
};
