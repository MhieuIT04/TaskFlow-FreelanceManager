const mongoose = require('mongoose');
require('dotenv').config();
const connectDB = require('./config/db');
const Task = require('./models/taskModel');
const User = require('./models/userModel');

const createDemoTask = async () => {
  try {
    await connectDB();

    // Find a client and a freelancer
    const client = await User.findOne({ role: 1 });
    const freelancer = await User.findOne({ role: 0 });

    if (!client || !freelancer) {
      console.error('Client or Freelancer not found. Did you seed users?');
      process.exit(1);
    }

    const existing = await Task.findOne({ title: 'Demo: Build landing page' });
    if (existing) {
      console.log('Demo task already exists');
      process.exit();
    }

    const task = new Task({
      title: 'Demo: Build landing page',
      description: 'Create a responsive landing page for the product. Use HTML/CSS and simple JS.',
      status: 'Todo',
      createdBy: client._id,
      assignedTo: freelancer._id,
      paymentStatus: 'Pending',
      paymentAmount: 100
    });

    await task.save();
    console.log('Demo task created:', task._id);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

createDemoTask();