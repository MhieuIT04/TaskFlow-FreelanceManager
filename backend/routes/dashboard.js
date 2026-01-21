const express = require('express');
const router = express.Router();
const Task = require('../models/taskModel');
const User = require('../models/userModel');
const { protect } = require('../middleware/auth');

// GET dashboard stats
router.get('/stats', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    let stats = {};

    if (userRole === 1) { // Client
      // Stats for client
      const totalTasks = await Task.countDocuments({ createdBy: userId });
      const completedTasks = await Task.countDocuments({ createdBy: userId, status: 'Done' });
      const inProgressTasks = await Task.countDocuments({ createdBy: userId, status: 'In Progress' });
      const pendingTasks = await Task.countDocuments({ createdBy: userId, status: 'Todo' });
      
      const totalSpent = await Task.aggregate([
        { $match: { createdBy: userId, paymentStatus: { $in: ['Paid', 'Released'] } } },
        { $group: { _id: null, total: { $sum: '$paymentAmount' } } }
      ]);

      const pendingPayments = await Task.aggregate([
        { $match: { createdBy: userId, paymentStatus: 'Pending' } },
        { $group: { _id: null, total: { $sum: '$paymentAmount' } } }
      ]);

      stats = {
        totalTasks,
        completedTasks,
        inProgressTasks,
        todoTasks: pendingTasks, // Add this for chart
        pendingTasks,
        totalSpent: totalSpent[0]?.total || 0,
        pendingPayments: pendingPayments[0]?.total || 0,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      };

    } else { // Freelancer
      // Stats for freelancer
      const totalTasks = await Task.countDocuments({ assignedTo: userId });
      const completedTasks = await Task.countDocuments({ assignedTo: userId, status: 'Done' });
      const inProgressTasks = await Task.countDocuments({ assignedTo: userId, status: 'In Progress' });
      const pendingTasks = await Task.countDocuments({ assignedTo: userId, status: 'Todo' });
      
      const totalEarned = await Task.aggregate([
        { $match: { assignedTo: userId, paymentStatus: 'Released' } },
        { $group: { _id: null, total: { $sum: '$paymentAmount' } } }
      ]);

      const pendingEarnings = await Task.aggregate([
        { $match: { assignedTo: userId, paymentStatus: 'Paid' } },
        { $group: { _id: null, total: { $sum: '$paymentAmount' } } }
      ]);

      stats = {
        totalTasks,
        completedTasks,
        inProgressTasks,
        todoTasks: pendingTasks, // Add this for chart
        pendingTasks,
        totalEarned: totalEarned[0]?.total || 0,
        pendingEarnings: pendingEarnings[0]?.total || 0,
        balance: req.user.balance || 0,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      };
    }

    res.json(stats);
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET recent activities
router.get('/activities', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    let query = {};
    if (userRole === 1) { // Client
      query = { createdBy: userId };
    } else { // Freelancer
      query = { assignedTo: userId };
    }

    const recentTasks = await Task.find(query)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ updatedAt: -1 })
      .limit(10);

    const activities = recentTasks.map(task => ({
      id: task._id,
      type: 'task',
      title: task.title,
      status: task.status,
      paymentStatus: task.paymentStatus,
      paymentAmount: task.paymentAmount,
      createdBy: task.createdBy,
      assignedTo: task.assignedTo,
      updatedAt: task.updatedAt
    }));

    res.json(activities);
  } catch (error) {
    console.error('Dashboard activities error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;