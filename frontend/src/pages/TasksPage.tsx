import React, { useEffect, useState } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import type { TaskType } from '../store/useTaskStore';
import { KanbanBoard } from '../components/KanbanBoard';
import { TaskModal } from '../components/TaskModal';
import { TaskCard } from '../components/TaskCard';
import { 
  Trello, 
  List, 
  Search, 
  Plus, 
  SlidersHorizontal
} from 'lucide-react';

export const TasksPage: React.FC = () => {
  const {
    tasks,
    fetchTasks,
    loading,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    sortBy,
    sortOrder,
    setSorting,
  } = useTaskStore();

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<TaskType | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskType['status']>('To Do');

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleEditTask = (task: TaskType) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleAddTask = (status: TaskType['status'] = 'To Do') => {
    setTaskToEdit(null);
    setDefaultStatus(status);
    setIsModalOpen(true);
  };

  // Group tasks for list view
  const todoTasks = tasks.filter((t) => t.status === 'To Do');
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress');
  const completedTasks = tasks.filter((t) => t.status === 'Completed');

  const renderListGroup = (title: string, groupTasks: TaskType[]) => (
    <div className="space-y-3">
      <div className="flex items-center gap-2 border-b border-slate-200/50 dark:border-slate-800/40 pb-2">
        <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300 font-outfit">{title}</h3>
        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 text-slate-500 font-medium">
          {groupTasks.length}
        </span>
      </div>
      {groupTasks.length === 0 ? (
        <p className="text-xs text-slate-400 dark:text-slate-500 py-2 italic">No tasks in this group</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groupTasks.map((task) => (
            <TaskCard key={task._id} task={task} onEdit={handleEditTask} />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col">
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-outfit text-slate-800 dark:text-white">Workspace Tasks</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-light mt-0.5">Manage details, reorder states, and delegate duties</p>
        </div>

        {/* View togglers & action buttons */}
        <div className="flex items-center gap-3">
          {/* Toggle buttons */}
          <div className="flex bg-slate-200/50 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200/35 dark:border-slate-800/20">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all select-none
                ${viewMode === 'kanban' 
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'}`}
            >
              <Trello size={14} />
              Kanban
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all select-none
                ${viewMode === 'list' 
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'}`}
            >
              <List size={14} />
              List
            </button>
          </div>

          {/* New Task Trigger */}
          <button
            onClick={() => handleAddTask()}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold gradient-btn rounded-xl select-none"
          >
            <Plus size={14} />
            Create Task
          </button>
        </div>
      </div>

      {/* Control panel (Filters + search) */}
      <div className="p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 glass-panel flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-indigo-400 text-slate-850 dark:text-white"
            placeholder="Search by title or description..."
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold text-slate-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 rounded-lg text-[10px] font-medium text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="">All Statuses</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Priority */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold text-slate-500">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 rounded-lg text-[10px] font-medium text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold text-slate-500">Sort:</span>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSorting(field, order as 'asc' | 'desc');
              }}
              className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 rounded-lg text-[10px] font-medium text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="dueDate-asc">Due Date (Soonest)</option>
              <option value="dueDate-desc">Due Date (Latest)</option>
              <option value="priority-desc">Priority</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1">
        {loading ? (
          <div className="h-full flex items-center justify-center py-24">
            <Plus className="animate-spin text-indigo-600 dark:text-indigo-400" size={32} />
          </div>
        ) : tasks.length === 0 ? (
          <div className="h-full border border-dashed border-slate-200 dark:border-slate-850/60 rounded-3xl flex flex-col items-center justify-center p-12 text-center py-20 bg-white/20 dark:bg-slate-950/10">
            <SlidersHorizontal className="text-slate-300 dark:text-slate-700 mb-3" size={48} />
            <h3 className="font-bold text-base text-slate-800 dark:text-slate-200 font-outfit">No Tasks Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm font-light leading-relaxed">
              We couldn't find any tasks matching your filters. Create a new task or adjust your search query.
            </p>
            <button
              onClick={() => handleAddTask()}
              className="mt-4 px-4 py-2 text-xs font-semibold gradient-btn rounded-xl"
            >
              Add Your First Task
            </button>
          </div>
        ) : viewMode === 'kanban' ? (
          <KanbanBoard 
            tasks={tasks} 
            onEditTask={handleEditTask}
            onAddTask={handleAddTask}
          />
        ) : (
          <div className="space-y-8 pb-6">
            {renderListGroup('To Do', todoTasks)}
            {renderListGroup('In Progress', inProgressTasks)}
            {renderListGroup('Completed', completedTasks)}
          </div>
        )}
      </div>

      {/* Modal portal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        taskToEdit={taskToEdit}
        defaultStatus={defaultStatus}
      />
    </div>
  );
};
