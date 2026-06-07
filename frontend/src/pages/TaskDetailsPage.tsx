import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Calendar, 
  User, 
  Users, 
  Clock, 
  MessageSquare, 
  Plus, 
  Trash2,
  AlertCircle,
  FileText,
  BadgeAlert
} from 'lucide-react';
import api from '../utils/api';
import { useTaskStore } from '../store/useTaskStore';
import type { TaskType } from '../store/useTaskStore';
import { useAuthStore } from '../store/useAuthStore';

interface CommentType {
  id: string;
  userName: string;
  text: string;
  createdAt: string;
}

export const TaskDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { deleteTask } = useTaskStore();
  const { user } = useAuthStore();
  
  const [task, setTask] = useState<TaskType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Comments state persisted locally
  const [comments, setComments] = useState<CommentType[]>([]);
  const [commentInput, setCommentInput] = useState('');

  useEffect(() => {
    const fetchTaskDetails = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const response = await api.get(`/api/tasks/${id}`);
        setTask(response.data);
        
        // Fetch comments from localStorage for this task ID
        const storedComments = localStorage.getItem(`comments-${id}`);
        if (storedComments) {
          setComments(JSON.parse(storedComments));
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load task details');
      } finally {
        setLoading(false);
      }
    };

    fetchTaskDetails();
  }, [id]);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !user || !id) return;

    const newComment: CommentType = {
      id: `${Date.now()}`,
      userName: user.name,
      text: commentInput.trim(),
      createdAt: new Date().toISOString()
    };

    const updatedComments = [newComment, ...comments];
    setComments(updatedComments);
    localStorage.setItem(`comments-${id}`, JSON.stringify(updatedComments));
    setCommentInput('');
  };

  const handleDeleteTask = async () => {
    if (!task) return;
    if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      const success = await deleteTask(task._id);
      if (success) {
        navigate('/tasks');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Clock size={32} className="animate-spin text-indigo-600 dark:text-indigo-400" />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center space-y-4">
        <AlertCircle size={48} className="text-rose-500" />
        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Error Loading Task</h3>
        <p className="text-xs text-slate-500 max-w-sm text-center">{error || 'Task not found or has been deleted.'}</p>
        <Link to="/tasks" className="px-4 py-2 text-xs font-semibold gradient-btn rounded-xl">
          Back to Tasks Board
        </Link>
      </div>
    );
  }

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';

  const priorityColors = {
    Low: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-250',
    Medium: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-250',
    High: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border-rose-250',
  };

  const statusColors = {
    'To Do': 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border-blue-250',
    'In Progress': 'bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 border-purple-250',
    'Completed': 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-250',
  };

  const canDelete = user && (
    user.role === 'admin' || 
    task.createdBy._id === user._id || 
    (task.assignedTo && task.assignedTo._id === user._id)
  );

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-4xl mx-auto w-full">
      {/* Header Back Button */}
      <div className="flex items-center justify-between">
        <Link 
          to="/tasks"
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Workspace
        </Link>
        {canDelete && (
          <button
            onClick={handleDeleteTask}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-colors border border-rose-200/50 dark:border-rose-900/40"
          >
            <Trash2 size={14} />
            Delete Task
          </button>
        )}
      </div>

      {/* Main card */}
      <div className="p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 glass-card space-y-6">
        
        {/* Title & Tags */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${priorityColors[task.priority]}`}>
              {task.priority} Priority
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${statusColors[task.status]}`}>
              {task.status}
            </span>
            {isOverdue && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border border-rose-200 flex items-center gap-1">
                <BadgeAlert size={10} />
                Overdue
              </span>
            )}
          </div>
          
          <h2 className="text-2xl font-bold font-outfit text-slate-900 dark:text-white leading-tight">
            {task.title}
          </h2>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/20 dark:border-slate-850/40">
          
          {/* Due date */}
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Due Date</span>
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-350 text-xs">
              <Calendar size={14} className="text-slate-400" />
              <span>
                {task.dueDate 
                  ? new Date(task.dueDate).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })
                  : 'No due date set'}
              </span>
            </div>
          </div>

          {/* Assignee */}
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Assigned To</span>
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-350 text-xs">
              <Users size={14} className="text-slate-400" />
              <span className="truncate">{task.assignedTo ? task.assignedTo.name : 'Unassigned'}</span>
            </div>
          </div>

          {/* Created by */}
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Created By</span>
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-350 text-xs">
              <User size={14} className="text-slate-400" />
              <span className="truncate">{task.createdBy ? task.createdBy.name : 'Unknown'}</span>
            </div>
          </div>

          {/* Created Date */}
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Created On</span>
            <div className="flex items-center gap-1.5 text-slate-750 dark:text-slate-350 text-xs">
              <Clock size={14} className="text-slate-400" />
              <span>{new Date(task.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>

        </div>

        {/* Task description */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
            <FileText size={16} className="text-slate-450" />
            <h4 className="font-semibold text-sm font-outfit">Task Details</h4>
          </div>
          <div className="p-4 rounded-2xl bg-white/50 dark:bg-slate-900/20 border border-slate-200/50 dark:border-slate-800/40 text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-light">
            {task.description || 'This task does not have any details specified yet.'}
          </div>
        </div>

      </div>

      {/* Comments section */}
      <div className="p-6 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 glass-card space-y-4">
        <div className="flex items-center gap-1.5 text-slate-850 dark:text-white border-b border-slate-100 dark:border-slate-850/50 pb-3">
          <MessageSquare size={16} className="text-indigo-600 dark:text-indigo-400" />
          <h3 className="font-bold text-sm font-outfit">Discussion Feed</h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-800/60 text-slate-500 font-medium">
            {comments.length}
          </span>
        </div>

        {/* Comment input form */}
        <form onSubmit={handlePostComment} className="flex gap-3">
          <input
            type="text"
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 text-slate-800 dark:text-white"
            placeholder="Type a comment, ask a question..."
          />
          <button
            type="submit"
            className="px-4 py-2.5 text-xs font-semibold gradient-btn rounded-xl flex items-center gap-1"
          >
            <Plus size={14} />
            Post
          </button>
        </form>

        {/* Comments List */}
        <div className="space-y-4 max-h-80 overflow-y-auto pt-2">
          {comments.length === 0 ? (
            <p className="text-center py-6 text-xs text-slate-500 font-light">No comments posted yet. Start the conversation!</p>
          ) : (
            comments.map((comm) => (
              <div key={comm.id} className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/10 dark:border-slate-800/30 space-y-1.5">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-semibold text-slate-900 dark:text-white">{comm.userName}</span>
                  <span className="text-slate-400 dark:text-slate-500">
                    {new Date(comm.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-355 leading-relaxed font-light">{comm.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
