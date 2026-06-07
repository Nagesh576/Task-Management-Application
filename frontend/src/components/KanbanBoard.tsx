import React, { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import { useTaskStore } from '../store/useTaskStore';
import type { TaskType } from '../store/useTaskStore';
import { TaskCard } from './TaskCard';
import { Clock, CheckCircle, ListTodo, Plus } from 'lucide-react';

interface KanbanBoardProps {
  tasks: TaskType[];
  onEditTask: (task: TaskType) => void;
  onAddTask: (status: TaskType['status']) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ 
  tasks, 
  onEditTask,
  onAddTask 
}) => {
  const { updateTask } = useTaskStore();
  const [mounted, setMounted] = useState(false);

  // Gated rendering for React 18/19 Droppable mount validation
  useEffect(() => {
    setMounted(true);
  }, []);

  const columns: { id: TaskType['status']; title: string; icon: any; color: string }[] = [
    { id: 'To Do', title: 'To Do', icon: ListTodo, color: 'border-t-blue-500 bg-blue-500/5 dark:bg-blue-500/[0.02]' },
    { id: 'In Progress', title: 'In Progress', icon: Clock, color: 'border-t-purple-500 bg-purple-500/5 dark:bg-purple-500/[0.02]' },
    { id: 'Completed', title: 'Completed', icon: CheckCircle, color: 'border-t-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/[0.02]' }
  ];

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    // Dropped outside a valid droppable
    if (!destination) return;

    // Dropped in same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newStatus = destination.droppableId as TaskType['status'];
    
    // Update task status in database & broadcast to socket
    await updateTask(draggableId, { status: newStatus });
  };

  if (!mounted) return null;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 overflow-x-auto pb-4">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          const ColIcon = col.icon;

          return (
            <div 
              key={col.id} 
              className={`flex flex-col rounded-2xl border-t-4 border border-x-slate-200/40 border-b-slate-200/40 dark:border-x-slate-800/40 dark:border-b-slate-800/40 p-4 min-w-[280px] kanban-column ${col.color}`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <ColIcon size={16} className="text-slate-500" />
                  <span className="font-semibold text-sm text-slate-800 dark:text-slate-200 font-outfit">{col.title}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-medium">
                    {colTasks.length}
                  </span>
                </div>
                
                <button
                  onClick={() => onAddTask(col.id)}
                  className="p-1 rounded-lg text-slate-500 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                  title={`Add task to ${col.title}`}
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Tasks Droppable container */}
              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 flex flex-col gap-3 rounded-xl transition-colors duration-200 py-1
                      ${snapshot.isDraggingOver ? 'bg-slate-100/40 dark:bg-slate-900/10' : ''}`}
                  >
                    {colTasks.length === 0 ? (
                      <div className="flex-1 border border-dashed border-slate-200 dark:border-slate-800/60 rounded-xl flex flex-col items-center justify-center p-8 text-center min-h-[150px]">
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-light">Drag cards here or click + to add</p>
                      </div>
                    ) : (
                      colTasks.map((task, index) => (
                        <Draggable key={task._id} draggableId={task._id} index={index}>
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              className={dragSnapshot.isDragging ? 'task-drag-preview' : ''}
                            >
                              <TaskCard task={task} onEdit={onEditTask} />
                            </div>
                          )}
                        </Draggable>
                      ))
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
};
