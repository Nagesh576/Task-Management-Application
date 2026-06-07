import Task from '../models/Task.js';

// Get dashboard statistics
// GET /api/dashboard/stats
export const getDashboardStats = async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments({});
    const completedTasks = await Task.countDocuments({ status: 'Completed' });
    const pendingTasks = await Task.countDocuments({ status: { $in: ['To Do', 'In Progress'] } });
    
    // Overdue: Due date exists, is before now, and is not completed
    const overdueTasks = await Task.countDocuments({
      status: { $ne: 'Completed' },
      dueDate: { $lt: new Date() }
    });

    // Priority Distribution
    const lowPriority = await Task.countDocuments({ priority: 'Low' });
    const mediumPriority = await Task.countDocuments({ priority: 'Medium' });
    const highPriority = await Task.countDocuments({ priority: 'High' });

    // Status Distribution
    const todoTasks = await Task.countDocuments({ status: 'To Do' });
    const inProgressTasks = await Task.countDocuments({ status: 'In Progress' });

    // Recent activities (compile last 5 updated tasks as activities)
    const recentTasks = await Task.find({})
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name')
      .sort({ updatedAt: -1 })
      .limit(6);

    const recentActivities = recentTasks.map((task) => {
      let action = 'updated';
      if (task.createdAt.getTime() === task.updatedAt.getTime()) {
        action = 'created';
      } else if (task.status === 'Completed') {
        action = 'completed';
      }

      return {
        id: task._id,
        title: task.title,
        action,
        user: task.assignedTo ? task.assignedTo.name : (task.createdBy ? task.createdBy.name : 'Unknown User'),
        date: task.updatedAt,
      };
    });

    res.json({
      summary: {
        totalTasks,
        completedTasks,
        pendingTasks,
        overdueTasks,
      },
      priorityDistribution: [
        { name: 'Low', value: lowPriority, color: '#10B981' }, // emerald
        { name: 'Medium', value: mediumPriority, color: '#F59E0B' }, // amber
        { name: 'High', value: highPriority, color: '#EF4444' }, // red
      ],
      statusDistribution: [
        { name: 'To Do', value: todoTasks, color: '#3B82F6' }, // blue
        { name: 'In Progress', value: inProgressTasks, color: '#8B5CF6' }, // purple
        { name: 'Completed', value: completedTasks, color: '#10B981' }, // green
      ],
      recentActivities,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
