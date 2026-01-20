const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/auth');
const { upload, handleUploadError, getFileInfo, deleteFile } = require('../middleware/upload');
const User = require('../models/userModel');
const Task = require('../models/taskModel');

// Upload avatar
router.post('/avatar', protect, upload.single('avatar'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Không có file nào được upload' });
    }

    const fileInfo = getFileInfo(req.file);
    
    // Update user avatar in database
    User.findByIdAndUpdate(
      req.user._id,
      { avatar: fileInfo.url },
      { new: true }
    ).then(user => {
      res.json({
        message: 'Avatar đã được cập nhật',
        file: fileInfo,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar
        }
      });
    }).catch(error => {
      // Delete uploaded file if database update fails
      deleteFile(req.file.path);
      res.status(500).json({ message: 'Lỗi cập nhật avatar', error: error.message });
    });

  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
}, handleUploadError);

// Upload task attachments
router.post('/attachment/:taskId', protect, upload.array('attachments', 10), async (req, res) => {
  try {
    const { taskId } = req.params;
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Không có file nào được upload' });
    }

    // Verify task exists and user has access
    const task = await Task.findById(taskId);
    if (!task) {
      // Delete uploaded files
      req.files.forEach(file => deleteFile(file.path));
      return res.status(404).json({ message: 'Task không tồn tại' });
    }

    // Check if user has permission (creator or assignee)
    const hasPermission = task.createdBy.toString() === req.user._id.toString() ||
                         (task.assignedTo && task.assignedTo.toString() === req.user._id.toString());
    
    if (!hasPermission) {
      // Delete uploaded files
      req.files.forEach(file => deleteFile(file.path));
      return res.status(403).json({ message: 'Không có quyền upload file cho task này' });
    }

    // Process uploaded files
    const attachments = req.files.map(file => ({
      ...getFileInfo(file),
      uploadedBy: req.user._id,
      uploadedAt: new Date()
    }));

    // Add attachments to task
    task.attachments = task.attachments || [];
    task.attachments.push(...attachments);
    await task.save();

    // Emit socket event for real-time update
    const io = req.app && req.app.get && req.app.get('io');
    if (io) {
      io.emit('task:updated', task);
      io.to(`task_${taskId}`).emit('attachment:uploaded', {
        taskId,
        attachments,
        uploadedBy: req.user.name
      });
    }

    res.json({
      message: `Đã upload ${attachments.length} file thành công`,
      attachments,
      task: {
        _id: task._id,
        title: task.title,
        attachments: task.attachments
      }
    });

  } catch (error) {
    console.error('Attachment upload error:', error);
    // Clean up uploaded files on error
    if (req.files) {
      req.files.forEach(file => deleteFile(file.path));
    }
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
}, handleUploadError);

// Get file (with access control)
router.get('/:type/:filename', protect, (req, res) => {
  try {
    const { type, filename } = req.params;
    
    // Validate type
    const allowedTypes = ['avatars', 'attachments', 'temp'];
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({ message: 'Loại file không hợp lệ' });
    }

    const filePath = path.join(__dirname, '../uploads', type, filename);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File không tồn tại' });
    }

    // For avatars, allow access to all authenticated users
    if (type === 'avatars') {
      return res.sendFile(filePath);
    }

    // For attachments, check task access
    if (type === 'attachments') {
      // Find task containing this attachment
      Task.findOne({ 'attachments.filename': filename })
        .then(task => {
          if (!task) {
            return res.status(404).json({ message: 'File không tồn tại trong hệ thống' });
          }

          // Check access permission
          const hasAccess = task.createdBy.toString() === req.user._id.toString() ||
                           (task.assignedTo && task.assignedTo.toString() === req.user._id.toString());
          
          if (!hasAccess) {
            return res.status(403).json({ message: 'Không có quyền truy cập file này' });
          }

          res.sendFile(filePath);
        })
        .catch(error => {
          console.error('File access error:', error);
          res.status(500).json({ message: 'Lỗi server' });
        });
      return;
    }

    // For temp files, allow access to uploader only
    res.sendFile(filePath);

  } catch (error) {
    console.error('File serve error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

// Delete attachment
router.delete('/attachment/:taskId/:filename', protect, async (req, res) => {
  try {
    const { taskId, filename } = req.params;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task không tồn tại' });
    }

    // Check permission
    const hasPermission = task.createdBy.toString() === req.user._id.toString() ||
                         (task.assignedTo && task.assignedTo.toString() === req.user._id.toString());
    
    if (!hasPermission) {
      return res.status(403).json({ message: 'Không có quyền xóa file này' });
    }

    // Find and remove attachment
    const attachmentIndex = task.attachments.findIndex(att => att.filename === filename);
    if (attachmentIndex === -1) {
      return res.status(404).json({ message: 'File không tồn tại trong task' });
    }

    const attachment = task.attachments[attachmentIndex];
    
    // Delete physical file
    const filePath = path.join(__dirname, '../uploads/attachments', filename);
    deleteFile(filePath);

    // Remove from database
    task.attachments.splice(attachmentIndex, 1);
    await task.save();

    // Emit socket event
    const io = req.app && req.app.get && req.app.get('io');
    if (io) {
      io.emit('task:updated', task);
      io.to(`task_${taskId}`).emit('attachment:deleted', {
        taskId,
        filename,
        deletedBy: req.user.name
      });
    }

    res.json({
      message: 'File đã được xóa',
      filename,
      task: {
        _id: task._id,
        title: task.title,
        attachments: task.attachments
      }
    });

  } catch (error) {
    console.error('Delete attachment error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

// Get user's files
router.get('/my-files', protect, async (req, res) => {
  try {
    const { type = 'all', limit = 20, page = 1 } = req.query;
    
    let query = {};
    if (req.user.role === 1) { // Client
      query = { createdBy: req.user._id };
    } else { // Freelancer
      query = { assignedTo: req.user._id };
    }

    const tasks = await Task.find(query)
      .select('title attachments createdAt')
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // Flatten attachments with task info
    const files = [];
    tasks.forEach(task => {
      if (task.attachments && task.attachments.length > 0) {
        task.attachments.forEach(attachment => {
          files.push({
            ...attachment,
            taskId: task._id,
            taskTitle: task.title,
            taskCreatedBy: task.createdBy,
            taskAssignedTo: task.assignedTo
          });
        });
      }
    });

    res.json({
      files,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: files.length
      }
    });

  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

module.exports = router;