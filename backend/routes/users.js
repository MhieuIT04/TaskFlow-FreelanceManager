const express = require('express');
const router = express.Router();
const User = require('../models/userModel');
const Task = require('../models/taskModel');
const { protect } = require('../middleware/auth');

// GET all users (with filters)
router.get('/', protect, async (req, res) => {
  try {
    const { role, skills, location, limit = 20, page = 1 } = req.query;
    
    let query = {};
    
    // Filter by role
    if (role !== undefined) {
      query.role = parseInt(role);
    }
    
    // Filter by skills
    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim());
      query.skills = { $in: skillsArray };
    }
    
    // Filter by location
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    
    const users = await User.find(query)
      .select('-password -notificationPreferences')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort({ createdAt: -1 });
    
    const total = await User.countDocuments(query);
    
    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET single user by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -notificationPreferences');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user stats if it's a freelancer
    let stats = null;
    if (user.role === 0) { // Freelancer
      const totalTasks = await Task.countDocuments({ assignedTo: user._id });
      const completedTasks = await Task.countDocuments({ assignedTo: user._id, status: 'Done' });
      const totalEarned = await Task.aggregate([
        { $match: { assignedTo: user._id, paymentStatus: 'Released' } },
        { $group: { _id: null, total: { $sum: '$paymentAmount' } } }
      ]);
      
      stats = {
        totalTasks,
        completedTasks,
        totalEarned: totalEarned[0]?.total || 0,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      };
    }
    
    res.json({ ...user.toObject(), stats });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT update user profile
router.put('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user can update this profile
    if (req.user._id.toString() !== id) {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }
    
    const { name, bio, skills, location, website, phone } = req.body;
    
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (skills !== undefined) updateData.skills = skills;
    if (location !== undefined) updateData.location = location;
    if (website !== undefined) updateData.website = website;
    if (phone !== undefined) updateData.phone = phone;
    
    // Update last active
    updateData.lastActive = new Date();
    
    const user = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -notificationPreferences');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET freelancers (for task assignment)
router.get('/freelancers/list', protect, async (req, res) => {
  try {
    const { skills, location } = req.query;
    
    let query = { role: 0 }; // Freelancers only
    
    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim());
      query.skills = { $in: skillsArray };
    }
    
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    
    const freelancers = await User.find(query)
      .select('name email avatar skills location isVerified createdAt')
      .sort({ createdAt: -1 });
    
    // Add stats for each freelancer
    const freelancersWithStats = await Promise.all(
      freelancers.map(async (freelancer) => {
        const totalTasks = await Task.countDocuments({ assignedTo: freelancer._id });
        const completedTasks = await Task.countDocuments({ assignedTo: freelancer._id, status: 'Done' });
        
        return {
          ...freelancer.toObject(),
          stats: {
            totalTasks,
            completedTasks,
            completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
          }
        };
      })
    );
    
    res.json(freelancersWithStats);
  } catch (error) {
    console.error('Get freelancers error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST search users
router.post('/search', protect, async (req, res) => {
  try {
    const { query, filters = {} } = req.body;
    
    let searchQuery = {};
    
    // Text search
    if (query) {
      searchQuery.$or = [
        { name: { $regex: query, $options: 'i' } },
        { bio: { $regex: query, $options: 'i' } },
        { skills: { $in: [new RegExp(query, 'i')] } }
      ];
    }
    
    // Apply filters
    if (filters.role !== undefined) {
      searchQuery.role = filters.role;
    }
    
    if (filters.skills && filters.skills.length > 0) {
      searchQuery.skills = { $in: filters.skills };
    }
    
    if (filters.location) {
      searchQuery.location = { $regex: filters.location, $options: 'i' };
    }
    
    if (filters.isVerified !== undefined) {
      searchQuery.isVerified = filters.isVerified;
    }
    
    const users = await User.find(searchQuery)
      .select('-password -notificationPreferences')
      .limit(20)
      .sort({ createdAt: -1 });
    
    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
