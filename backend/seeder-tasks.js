const mongoose = require('mongoose');
require('dotenv').config();
const Task = require('./models/taskModel');
const User = require('./models/userModel');
const connectDB = require('./config/db');

const importTasks = async () => {
  try {
    await connectDB();

    // Remove existing tasks
    await Task.deleteMany();

    // Get users
    const client = await User.findOne({ role: 1 });
    const freelancer = await User.findOne({ role: 0 });

    if (!client || !freelancer) {
      console.log('Please run seeder-users.js first');
      process.exit(1);
    }

    const tasks = [
      {
        title: 'Thiết kế logo cho startup',
        description: 'Cần thiết kế logo chuyên nghiệp cho công ty startup công nghệ. Yêu cầu phong cách hiện đại, đơn giản và dễ nhớ.',
        status: 'Todo',
        createdBy: client._id,
        assignedTo: freelancer._id,
        paymentAmount: 500,
        paymentStatus: 'Pending'
      },
      {
        title: 'Phát triển website bán hàng',
        description: 'Xây dựng website e-commerce với React và Node.js. Bao gồm giỏ hàng, thanh toán online và quản lý đơn hàng.',
        status: 'In Progress',
        createdBy: client._id,
        assignedTo: freelancer._id,
        paymentAmount: 2000,
        paymentStatus: 'Paid'
      },
      {
        title: 'Viết nội dung blog SEO',
        description: 'Viết 10 bài blog về công nghệ, mỗi bài 1000-1500 từ, tối ưu SEO và có hình ảnh minh họa.',
        status: 'Done',
        createdBy: client._id,
        assignedTo: freelancer._id,
        paymentAmount: 800,
        paymentStatus: 'Released'
      },
      {
        title: 'Thiết kế UI/UX cho mobile app',
        description: 'Thiết kế giao diện người dùng cho ứng dụng di động iOS/Android. Bao gồm wireframe, mockup và prototype.',
        status: 'Todo',
        createdBy: client._id,
        assignedTo: freelancer._id,
        paymentAmount: 1200,
        paymentStatus: 'Pending'
      },
      {
        title: 'Tối ưu hóa database MySQL',
        description: 'Phân tích và tối ưu hóa hiệu suất database, viết stored procedures và tối ưu các query chậm.',
        status: 'In Progress',
        createdBy: client._id,
        assignedTo: freelancer._id,
        paymentAmount: 1500,
        paymentStatus: 'Paid'
      }
    ];

    // Use save() to trigger any middleware
    for (const taskData of tasks) {
      const task = new Task(taskData);
      await task.save();
    }

    console.log('Tasks seeded');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

if (require.main === module) {
  importTasks();
}

module.exports = importTasks;