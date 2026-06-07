import Task from '../models/Task.js';

// Get all tasks with search, filter, and sorting
// GET /api/tasks
export const getTasks = async (req, res) => {
  try {
    const { status, priority, search, sortBy, order } = req.query;

    const query = {};

    // Filters
    if (status) {
      query.status = status;
    }
    if (priority) {
      query.priority = priority;
    }

    // Search query (title or description)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Build sort options
    let sortOptions = { createdAt: -1 }; // default: newest first
    if (sortBy) {
      const sortOrder = order === 'asc' ? 1 : -1;
      
      if (sortBy === 'priority') {
        // We'll sort by priority. In JavaScript we can map them, but in MongoDB we can sort alphabetically or we can do custom sorting in memory if needed.
        // For mongoDB, we sort by priority directly, but to make sorting robust:
        sortOptions = { priority: sortOrder };
      } else {
        sortOptions = { [sortBy]: sortOrder };
      }
    }

    const tasks = await Task.find(query)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort(sortOptions);

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get task by ID
// GET /api/tasks/:id
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new task
// POST /api/tasks
export const createTask = async (req, res) => {
  const { title, description, priority, status, dueDate, assignedTo } = req.body;

  try {
    const task = await Task.create({
      title,
      description,
      priority: priority || 'Medium',
      status: status || 'To Do',
      dueDate: dueDate || null,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
    });

    const populatedTask = await Task.findById(task._id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    // Emit Socket.io event for real-time task creation
    const io = req.app.get('socketio');
    if (io) {
      io.emit('task:created', populatedTask);
      
      // If task is assigned to someone else, emit a notification
      if (assignedTo && assignedTo.toString() !== req.user._id.toString()) {
        io.emit('notification', {
          id: `${Date.now()}`,
          message: `${req.user.name} assigned you a new task: "${title}"`,
          type: 'info',
          userId: assignedTo,
          taskId: task._id,
          createdAt: new Date(),
        });
      }
    }

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update task
// PUT /api/tasks/:id
export const updateTask = async (req, res) => {
  const { title, description, priority, status, dueDate, assignedTo } = req.body;

  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const previousAssignee = task.assignedTo;
    const previousStatus = task.status;

    // Update fields
    task.title = title !== undefined ? title : task.title;
    task.description = description !== undefined ? description : task.description;
    task.priority = priority !== undefined ? priority : task.priority;
    task.status = status !== undefined ? status : task.status;
    task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;
    task.assignedTo = assignedTo !== undefined ? (assignedTo === '' ? null : assignedTo) : task.assignedTo;

    const updatedTask = await task.save();
    
    const populatedTask = await Task.findById(updatedTask._id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    // Emit Socket.io event for real-time update
    const io = req.app.get('socketio');
    if (io) {
      io.emit('task:updated', populatedTask);

      // Create live notifications for key actions
      // 1. Task assigned to a new user
      if (assignedTo && (!previousAssignee || previousAssignee.toString() !== assignedTo.toString()) && assignedTo.toString() !== req.user._id.toString()) {
        io.emit('notification', {
          id: `${Date.now()}-assign`,
          message: `${req.user.name} assigned you the task: "${populatedTask.title}"`,
          type: 'info',
          userId: assignedTo,
          taskId: task._id,
          createdAt: new Date(),
        });
      }

      // 2. Task completed
      if (status === 'Completed' && previousStatus !== 'Completed') {
        const notifyUsers = [];
        if (populatedTask.createdBy && populatedTask.createdBy._id.toString() !== req.user._id.toString()) {
          notifyUsers.push(populatedTask.createdBy._id);
        }
        if (populatedTask.assignedTo && populatedTask.assignedTo._id.toString() !== req.user._id.toString()) {
          notifyUsers.push(populatedTask.assignedTo._id);
        }

        notifyUsers.forEach((uid) => {
          io.emit('notification', {
            id: `${Date.now()}-complete-${uid}`,
            message: `Task completed by ${req.user.name}: "${populatedTask.title}"`,
            type: 'success',
            userId: uid,
            taskId: task._id,
            createdAt: new Date(),
          });
        });
      }
    }

    res.json(populatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete task
// DELETE /api/tasks/:id
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Role check: Admin, task creator, or task assignee can delete
    const isAdmin = req.user.role === 'admin';
    const isCreator = task.createdBy.toString() === req.user._id.toString();
    const isAssignee = task.assignedTo && task.assignedTo.toString() === req.user._id.toString();

    if (!isAdmin && !isCreator && !isAssignee) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    const taskId = task._id;
    const taskTitle = task.title;
    const assignedUser = task.assignedTo;
    const creatorUser = task.createdBy;

    await Task.deleteOne({ _id: req.params.id });

    // Emit Socket.io event for deletion
    const io = req.app.get('socketio');
    if (io) {
      io.emit('task:deleted', taskId);

      // Emit deletion notification to assignee if deleted by someone else
      if (assignedUser && assignedUser.toString() !== req.user._id.toString()) {
        io.emit('notification', {
          id: `${Date.now()}-delete`,
          message: `${req.user.name} deleted the task: "${taskTitle}"`,
          type: 'warning',
          userId: assignedUser,
          createdAt: new Date(),
        });
      }
    }

    res.json({ message: 'Task removed successfully', id: taskId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
