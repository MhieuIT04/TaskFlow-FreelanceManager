const express = require('express');
const router = express.Router();
const Task = require('../models/taskModel');
const User = require('../models/userModel');
const { protect, checkClient, checkFreelancer } = require('../middleware/auth');
const emailService = require('../services/emailService');

// GET all tasks (optional query by user)
router.get('/', protect, async (req, res) => {
  try {
    // If query ?user=me, return tasks related to the user
    const query = {};
    if (req.query.user === 'me') {
      query.$or = [{ createdBy: req.user._id }, { assignedTo: req.user._id }];
    }
    const tasks = await Task.find(query).populate('createdBy', 'name email role').populate('assignedTo', 'name email role');
    res.json(tasks);
  } catch (error) {
    console.error('GET /api/tasks error:', error && error.stack ? error.stack : error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET freelancers list (Client only)
router.get('/freelancers', protect, checkClient, async (req, res) => {
  try {
    const User = require('../models/userModel');
    const freelancers = await User.find({ role: 0 }).select('name email _id');
    res.json(freelancers);
  } catch (error) {
    console.error('GET /api/tasks/freelancers error:', error && error.stack ? error.stack : error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET single task by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check permission: only creator or assigned freelancer can view
    if (task.createdBy._id.toString() !== req.user._id.toString() && 
        (!task.assignedTo || task.assignedTo._id.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Not permitted to view this task' });
    }

    res.json(task);
  } catch (error) {
    console.error('GET /api/tasks/:id error:', error && error.stack ? error.stack : error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST create task (Client only)
router.post('/', protect, checkClient, async (req, res) => {
  try {
    const { title, description, assignedTo, paymentAmount, dueDate, priority, tags } = req.body;
    
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const task = new Task({ 
      title, 
      description, 
      assignedTo, 
      paymentAmount: paymentAmount || 0,
      dueDate,
      priority: priority || 'Medium',
      tags: tags || [],
      createdBy: req.user._id 
    });
    
    await task.save();
    await task.populate('createdBy', 'name email role');
    await task.populate('assignedTo', 'name email role');

    // Send email notification if freelancer is assigned
    if (assignedTo && task.assignedTo) {
      try {
        // Check if freelancer wants email notifications
        const freelancer = await User.findById(assignedTo);
        const emailEnabled = freelancer.notificationPreferences?.email?.taskAssigned !== false;
        
        if (emailEnabled && process.env.EMAIL_ENABLED === 'true') {
          await emailService.sendTaskAssignedNotification(
            freelancer, 
            task, 
            req.user
          );
        }
      } catch (emailError) {
        console.error('Failed to send task assignment email:', emailError);
        // Don't fail the task creation if email fails
      }
    }

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      io.emit('task:created', task);
      // Notify assigned freelancer if exists
      if (assignedTo) {
        io.to(`user_${assignedTo}`).emit('notification', {
          type: 'task_assigned',
          title: 'Công việc mới được giao',
          message: `Bạn được giao task mới: ${title}`,
          taskId: task._id
        });
      }
    }

    res.status(201).json(task);
  } catch (error) {
    console.error('POST /api/tasks error:', error && error.stack ? error.stack : error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PATCH update status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body; // expected: 'Todo' | 'In Progress' | 'Done'
    const task = await Task.findById(req.params.id).populate('createdBy', 'name email').populate('assignedTo', 'name email');
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Permission: assigned freelancer or creator can update
    if (!task.assignedTo || (task.assignedTo._id.toString() !== req.user._id.toString() && task.createdBy._id.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Not permitted to update task' });
    }

    const oldStatus = task.status;
    task.status = status;
    await task.save();

    // Send email notification if task is completed
    if (status === 'Done' && oldStatus !== 'Done') {
      try {
        // Check if client wants email notifications
        const client = await User.findById(task.createdBy._id);
        const emailEnabled = client.notificationPreferences?.email?.taskCompleted !== false;
        
        if (emailEnabled && process.env.EMAIL_ENABLED === 'true') {
          await emailService.sendTaskCompletedNotification(
            client,
            task,
            task.assignedTo
          );
        }
      } catch (emailError) {
        console.error('Failed to send task completion email:', emailError);
        // Don't fail the status update if email fails
      }
    }

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      io.emit('task:updated', task);
      
      // Send real-time notification
      if (status === 'Done' && oldStatus !== 'Done') {
        io.to(`user_${task.createdBy._id}`).emit('notification', {
          type: 'task_completed',
          title: 'Công việc hoàn thành',
          message: `${task.assignedTo.name} đã hoàn thành "${task.title}"`,
          taskId: task._id
        });
      }
    }

    res.json(task);
  } catch (error) {
    console.error('PATCH /api/tasks/:id/status error:', error && error.stack ? error.stack : error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT update task details (Client only)
router.put('/:id', protect, checkClient, async (req, res) => {
  try {
    const { title, description, assignedTo, paymentAmount } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Only creator can update
    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not permitted to update task' });
    }

    task.title = title || task.title;
    task.description = description || task.description;
    task.assignedTo = assignedTo || task.assignedTo;
    task.paymentAmount = paymentAmount || task.paymentAmount;
    
    await task.save();
    await task.populate('createdBy', 'name email');
    await task.populate('assignedTo', 'name email');

    // Emit real-time event
    const io = req.app.get('io');
    if (io) io.emit('task:updated', task);

    res.json(task);
  } catch (error) {
    console.error('PUT /api/tasks/:id error:', error && error.stack ? error.stack : error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE task (Client only)
router.delete('/:id', protect, checkClient, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Only creator can delete
    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not permitted to delete task' });
    }

    // Don't allow deletion if payment is already made
    if (task.paymentStatus === 'Paid' || task.paymentStatus === 'Released') {
      return res.status(400).json({ message: 'Cannot delete task with completed payment' });
    }

    await Task.findByIdAndDelete(req.params.id);

    // Emit real-time event
    const io = req.app.get('io');
    if (io) io.emit('task:deleted', { taskId: req.params.id });

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/tasks/:id error:', error && error.stack ? error.stack : error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
