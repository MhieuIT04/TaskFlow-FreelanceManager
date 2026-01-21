const express = require('express');
const router = express.Router();
const bodyParser = require('body-parser');
const { protect, checkClient } = require('../middleware/auth');
const User = require('../models/userModel');
const emailService = require('../services/emailService');
const { 
  isStripeConfigured, 
  getStripeStatus, 
  createPaymentIntent, 
  retrievePaymentIntent, 
  constructWebhookEvent 
} = require('../config/stripe');

// Get Stripe configuration status
router.get('/config', (req, res) => {
  const status = getStripeStatus();
  res.json(status);
});

// Create PaymentIntent (Client pays into escrow)
router.post('/create-payment-intent', protect, checkClient, async (req, res) => {
  try {
    if (!isStripeConfigured()) {
      return res.status(500).json({ 
        message: 'Stripe chưa được cấu hình. Vui lòng liên hệ admin để thiết lập thanh toán.',
        status: getStripeStatus()
      });
    }

    const { amount, currency = 'usd', taskId } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Số tiền không hợp lệ' });
    }

    const paymentIntent = await createPaymentIntent(amount, currency, { taskId });

    // Attach to Task for reference (store intent id and amount)
    if (taskId) {
      const Task = require('../models/taskModel');
      const task = await Task.findById(taskId);
      if (task) {
        // Check if task belongs to the client
        if (task.createdBy.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: 'Không có quyền thanh toán cho task này' });
        }

        task.paymentIntentId = paymentIntent.id;
        task.paymentAmount = amount;
        task.paymentStatus = 'Pending';
        await task.save();

        // Notify clients to refresh task
        const io = req.app && req.app.get && req.app.get('io');
        if (io) io.emit('task:updated', task);
      }
    }

    res.json({ 
      clientSecret: paymentIntent.client_secret, 
      id: paymentIntent.id,
      status: 'success'
    });
  } catch (error) {
    console.error('Payment intent creation error:', error);
    res.status(500).json({ 
      message: 'Lỗi tạo payment intent: ' + error.message,
      status: 'error'
    });
  }
});

// Webhook endpoint (must be raw body)
// NOTE: configure this endpoint in Stripe dashboard and set STRIPE_WEBHOOK_SECRET
router.post('/webhook', bodyParser.raw({ type: 'application/json' }), (req, res) => {
  try {
    if (!isStripeConfigured()) {
      return res.status(500).json({ message: 'Stripe not configured' });
    }

    const sig = req.headers['stripe-signature'];
    const event = constructWebhookEvent(req.body, sig);

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        console.log('PaymentIntent succeeded:', paymentIntent.id, paymentIntent.metadata);

        // Mark the task as Paid in DB and notify via socket
        const Task = require('../models/taskModel');
        (async () => {
          try {
            const taskId = paymentIntent.metadata && paymentIntent.metadata.taskId;
            if (!taskId) return;
            const task = await Task.findById(taskId);
            if (!task) return;
            task.paymentStatus = 'Paid';
            task.paymentAmount = paymentIntent.amount_received / 100;
            task.paymentIntentId = paymentIntent.id;
            await task.save();

            // Emit event to frontend
            const io = req.app && req.app.get && req.app.get('io');
            if (io) io.emit('payment:succeeded', { taskId: task._id, paymentAmount: task.paymentAmount });
          } catch (err) {
            console.error('Error updating task after payment:', err);
          }
        })();

        break;
      }
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        console.log('PaymentIntent failed:', paymentIntent.id);
        
        // Update task status
        const Task = require('../models/taskModel');
        (async () => {
          try {
            const taskId = paymentIntent.metadata && paymentIntent.metadata.taskId;
            if (!taskId) return;
            const task = await Task.findById(taskId);
            if (!task) return;
            task.paymentStatus = 'Failed';
            await task.save();

            const io = req.app && req.app.get && req.app.get('io');
            if (io) io.emit('payment:failed', { taskId: task._id });
          } catch (err) {
            console.error('Error updating task after payment failure:', err);
          }
        })();
        
        break;
      }
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ message: 'Webhook Error: ' + error.message });
  }
});

// Release funds to freelancer (Client only)
router.post('/release', protect, checkClient, async (req, res) => {
  try {
    const { taskId } = req.body;
    const Task = require('../models/taskModel');
    const task = await Task.findById(taskId).populate('assignedTo').populate('createdBy');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.paymentStatus !== 'Paid') return res.status(400).json({ message: 'Payment not ready to release' });

    const freelancer = task.assignedTo;
    if (!freelancer) return res.status(400).json({ message: 'No freelancer assigned' });

    // Credit freelancer's balance (simple escrow simulation)
    const User = require('../models/userModel');
    freelancer.balance = (freelancer.balance || 0) + (task.paymentAmount || 0);
    await freelancer.save();

    task.paymentStatus = 'Released';
    await task.save();

    // Send email notification to freelancer
    try {
      // Check if freelancer wants email notifications
      const emailEnabled = freelancer.notificationPreferences?.email?.paymentReceived !== false;
      
      if (emailEnabled && process.env.EMAIL_ENABLED === 'true') {
        await emailService.sendPaymentReceivedNotification(
          freelancer,
          task,
          task.paymentAmount
        );
      }
    } catch (emailError) {
      console.error('Failed to send payment received email:', emailError);
      // Don't fail the release if email fails
    }

    // Notify via socket
    const io = req.app && req.app.get && req.app.get('io');
    if (io) {
      io.emit('payment:released', { taskId: task._id, amount: task.paymentAmount });
      
      // Send real-time notification to freelancer
      io.to(`user_${freelancer._id}`).emit('notification', {
        type: 'payment_received',
        title: 'Thanh toán đã nhận',
        message: `Bạn đã nhận được $${task.paymentAmount} cho "${task.title}"`,
        taskId: task._id
      });
    }

    res.json({ message: 'Funds released', task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get payment history (for both client and freelancer)
router.get('/history', protect, async (req, res) => {
  try {
    const Task = require('../models/taskModel');
    let query = {};
    
    if (req.user.role === 1) { // Client
      query = { createdBy: req.user._id, paymentStatus: { $in: ['Paid', 'Released'] } };
    } else { // Freelancer
      query = { assignedTo: req.user._id, paymentStatus: { $in: ['Paid', 'Released'] } };
    }

    const payments = await Task.find(query)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .select('title paymentAmount paymentStatus paymentIntentId createdAt updatedAt createdBy assignedTo')
      .sort({ updatedAt: -1 });

    res.json(payments);
  } catch (error) {
    console.error('Payment history error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user balance (Freelancer only)
router.get('/balance', protect, async (req, res) => {
  try {
    if (req.user.role !== 0) {
      return res.status(403).json({ message: 'Access denied: Freelancer only' });
    }

    const balance = req.user.balance || 0;
    
    // Also get pending earnings
    const Task = require('../models/taskModel');
    const pendingEarnings = await Task.aggregate([
      { $match: { assignedTo: req.user._id, paymentStatus: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$paymentAmount' } } }
    ]);

    res.json({
      balance,
      pendingEarnings: pendingEarnings[0]?.total || 0
    });
  } catch (error) {
    console.error('Balance error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Dev helper: simulate a successful payment webhook (Client only)
router.post('/simulate-paid', protect, checkClient, async (req, res) => {
  try {
    const { taskId, amount } = req.body;
    const Task = require('../models/taskModel');
    const task = await Task.findById(taskId).populate('assignedTo');
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Check if task belongs to the client
    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to simulate payment for this task' });
    }

    task.paymentStatus = 'Paid';
    task.paymentAmount = amount || task.paymentAmount || 100;
    await task.save();

    const io = req.app && req.app.get && req.app.get('io');
    if (io) io.emit('payment:succeeded', { taskId: task._id, paymentAmount: task.paymentAmount });

    res.json({ 
      message: 'Mô phỏng thanh toán thành công', 
      task: {
        _id: task._id,
        title: task.title,
        paymentStatus: task.paymentStatus,
        paymentAmount: task.paymentAmount
      }
    });
  } catch (err) {
    console.error('Simulate payment error:', err);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

module.exports = router;
