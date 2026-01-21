const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const emailService = require('../services/emailService');
const User = require('../models/userModel');
const Task = require('../models/taskModel');

// Get email service status
router.get('/email/status', protect, (req, res) => {
  try {
    const status = {
      configured: emailService.isConfigured,
      enabled: process.env.EMAIL_ENABLED === 'true'
    };
    res.json(status);
  } catch (error) {
    res.status(500).json({ message: 'Error checking email status', error: error.message });
  }
});

// Test email connection
router.post('/email/test', protect, async (req, res) => {
  try {
    if (!emailService.isConfigured) {
      return res.status(400).json({ message: 'Email service not configured' });
    }

    await emailService.verifyConnection();
    
    // Send test email to user
    const result = await emailService.sendEmail({
      to: req.user.email,
      subject: 'TaskFlow - Test Email',
      html: `
        <h2>Email Test Successful!</h2>
        <p>Hello ${req.user.name},</p>
        <p>This is a test email from TaskFlow. Your email notifications are working correctly!</p>
        <p>Sent at: ${new Date().toLocaleString()}</p>
      `,
      text: `Email Test Successful! Hello ${req.user.name}, this is a test email from TaskFlow.`
    });

    res.json({ 
      message: 'Test email sent successfully', 
      messageId: result.messageId 
    });
  } catch (error) {
    console.error('Email test failed:', error);
    res.status(500).json({ 
      message: 'Email test failed', 
      error: error.message 
    });
  }
});

// Send welcome email (manual trigger for testing)
router.post('/email/welcome', protect, async (req, res) => {
  try {
    if (!emailService.isConfigured) {
      return res.status(400).json({ message: 'Email service not configured' });
    }

    const result = await emailService.sendWelcomeEmail(req.user);
    
    res.json({ 
      message: 'Welcome email sent successfully', 
      messageId: result.messageId 
    });
  } catch (error) {
    console.error('Welcome email failed:', error);
    res.status(500).json({ 
      message: 'Welcome email failed', 
      error: error.message 
    });
  }
});

// Get user notification preferences
router.get('/preferences', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('notificationPreferences');
    
    // Default preferences if not set
    const defaultPreferences = {
      email: {
        taskAssigned: true,
        taskCompleted: true,
        paymentReceived: true,
        paymentReleased: true,
        weeklyReport: true
      },
      push: {
        taskAssigned: true,
        taskCompleted: true,
        paymentReceived: true,
        chatMessage: true
      }
    };

    const preferences = user.notificationPreferences || defaultPreferences;
    
    res.json(preferences);
  } catch (error) {
    console.error('Get preferences error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update user notification preferences
router.put('/preferences', protect, async (req, res) => {
  try {
    const { email, push } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.notificationPreferences = {
      email: email || user.notificationPreferences?.email || {},
      push: push || user.notificationPreferences?.push || {}
    };

    await user.save();
    
    res.json({ 
      message: 'Notification preferences updated', 
      preferences: user.notificationPreferences 
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get notification history
router.get('/history', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    
    // This would typically come from a notifications collection
    // For now, we'll return a mock response
    const notifications = [
      {
        id: 1,
        type: 'task_assigned',
        title: 'Công việc mới được giao',
        message: 'Bạn đã được giao công việc "Thiết kế logo"',
        read: false,
        createdAt: new Date(),
        data: { taskId: 'task123' }
      },
      {
        id: 2,
        type: 'payment_received',
        title: 'Thanh toán đã nhận',
        message: 'Bạn đã nhận được $500',
        read: true,
        createdAt: new Date(Date.now() - 3600000),
        data: { amount: 500 }
      }
    ];

    res.json({
      notifications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: notifications.length,
        pages: Math.ceil(notifications.length / limit)
      }
    });
  } catch (error) {
    console.error('Get notification history error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Mark notification as read
router.put('/read/:notificationId', protect, async (req, res) => {
  try {
    const { notificationId } = req.params;
    
    // This would typically update a notifications collection
    // For now, we'll return a success response
    
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Send bulk notifications (admin only)
router.post('/bulk', protect, async (req, res) => {
  try {
    // Check if user is admin (you might want to add an admin role)
    if (req.user.role !== 1) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { subject, message, userIds, type = 'announcement' } = req.body;
    
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required' });
    }

    let users;
    if (userIds && userIds.length > 0) {
      users = await User.find({ _id: { $in: userIds } }).select('name email');
    } else {
      users = await User.find({}).select('name email');
    }

    const results = [];
    
    for (const user of users) {
      try {
        const result = await emailService.sendEmail({
          to: user.email,
          subject,
          html: `
            <h2>${subject}</h2>
            <p>Xin chào ${user.name},</p>
            <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
              ${message.replace(/\n/g, '<br>')}
            </div>
            <p>Trân trọng,<br>TaskFlow Team</p>
          `,
          text: `${subject}\n\nXin chào ${user.name},\n\n${message}\n\nTrân trọng,\nTaskFlow Team`
        });
        
        results.push({ 
          userId: user._id, 
          email: user.email, 
          success: true, 
          messageId: result.messageId 
        });
      } catch (error) {
        results.push({ 
          userId: user._id, 
          email: user.email, 
          success: false, 
          error: error.message 
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    
    res.json({
      message: `Bulk notification sent to ${successCount}/${users.length} users`,
      results
    });
  } catch (error) {
    console.error('Bulk notification error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;