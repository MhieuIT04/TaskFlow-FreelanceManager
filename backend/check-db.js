const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/userModel');
const Task = require('./models/taskModel');

async function checkDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
    console.log('📍 Connected to:', mongoose.connection.host);
    console.log('🗄️  Database:', mongoose.connection.name);
    console.log('');

    // Check Users
    const userCount = await User.countDocuments();
    console.log(`👥 Users in database: ${userCount}`);
    
    if (userCount > 0) {
      const users = await User.find({}, 'name email role').limit(5);
      console.log('📋 Sample users:');
      users.forEach((user, index) => {
        console.log(`   ${index + 1}. ${user.name} (${user.email}) - Role: ${user.role === 1 ? 'Client' : 'Freelancer'}`);
      });
    }
    console.log('');

    // Check Tasks
    const taskCount = await Task.countDocuments();
    console.log(`📝 Tasks in database: ${taskCount}`);
    
    if (taskCount > 0) {
      const tasks = await Task.find({}, 'title status assignedTo createdBy paymentAmount').populate('assignedTo', 'name').populate('createdBy', 'name').limit(5);
      console.log('📋 Sample tasks:');
      tasks.forEach((task, index) => {
        console.log(`   ${index + 1}. "${task.title}" - Status: ${task.status}`);
        console.log(`      Created by: ${task.createdBy?.name || 'Unknown'}`);
        console.log(`      Assigned to: ${task.assignedTo?.name || 'Unassigned'}`);
        console.log(`      Payment: $${task.paymentAmount || 0}`);
        console.log('');
      });
    }

    // Check Collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📚 Collections in database:');
    collections.forEach(collection => {
      console.log(`   - ${collection.name}`);
    });

  } catch (error) {
    console.error('❌ Error checking database:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

checkDatabase();