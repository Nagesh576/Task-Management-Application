import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Edit, Trash2, Eye, AlertCircle } from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';
import type { TaskType } from '../store/useTaskStore';
import { useAuthStore } from '../store/useAuthStore';
import { motion } from 'framer-motion';

interface TaskCardProps {
  task: TaskType;
  onEdit: (task: TaskType) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit }) => {
  const { deleteTask } = useTaskStore();
  const { user } = useAuthStore();

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';

  const priorityColors = {
    Low: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/30',
    Medium: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/30',
    High: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border-rose-200/50 dark:border-rose-900/30',
  };

  const statusColors = {
    'To Do': 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200/50 dark:border-blue-900/30',
    'In Progress': 'bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 border-purple-200/50 dark:border-purple-900/30',
    'Completed': 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/30',
  };

  const formattedDate = task.dueDate 
    ? new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
    : null;

  // Authorization check for deleting
  const canDelete = user 
    && (user.role === 'admin' 
        || task.createdBy._id === user._id 
        || (task.assignedTo && task.assignedTo._id === user._id));

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      await deleteTask(task._id);
    }
  };

  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      className="p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 bg-white dark:bg-slate-900 shadow-sm space-y-3 relative group select-none"
    >
      {/* Header tags */}
      <div className="flex justify-between items-center">
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${priorityColors[task.priority]}`}>
          {task.priority} Priority
        </span>
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${statusColors[task.status]}`}>
          {task.status}
        </span>
      </div>

      {/* Title & Description */}
      <div className="space-y-1">
        <h4 className="font-semibold text-sm text-slate-800 dark:text-white line-clamp-1">{task.title}</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 font-light leading-relaxed">
          {task.description || 'No description provided.'}
        </p>
      </div>

      {/* Due date & Assignee & Actions */}
      <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-850/50">
        
        {/* Date block */}
        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          <Calendar size={14} className={isOverdue ? 'text-rose-500' : 'text-slate-400'} />
          <span className={`text-[10px] ${isOverdue ? 'text-rose-500 font-semibold flex items-center gap-0.5' : 'text-slate-500'}`}>
            {formattedDate || 'No due date'}
            {isOverdue && <AlertCircle size={10} className="animate-pulse" />}
          </span>
        </div>

        {/* Assignee & Actions */}
        <div className="flex items-center gap-2">
          {/* Assignee Initials */}
          {task.assignedTo ? (
            <div 
              title={`Assigned to ${task.assignedTo.name}`}
              className="w-6 h-6 rounded-full bg-indigo-500 text-white font-semibold text-[10px] flex items-center justify-center uppercase ring-2 ring-white dark:ring-slate-900"
            >
              {task.assignedTo.name.substring(0, 2)}
            </div>
          ) : (
            <div 
              title="Unassigned Task"
              className="w-6 h-6 rounded-full border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/20 text-slate-400 flex items-center justify-center text-[10px] select-none"
            >
              --
            </div>
          )}

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <Link
              to={`/tasks/${task._id}`}
              title="View Details"
              className="p-1 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              <Eye size={14} />
            </Link>
            <button
              onClick={() => onEdit(task)}
              title="Edit Task"
              className="p-1 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <Edit size={14} />
            </button>
            {canDelete && (
              <button
                onClick={handleDelete}
                title="Delete Task"
                className="p-1 rounded-md text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
};
