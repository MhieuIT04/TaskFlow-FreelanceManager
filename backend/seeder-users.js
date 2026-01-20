const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/userModel');
const connectDB = require('./config/db');

const importUsers = async () => {
  try {
    await connectDB();

    // Remove existing users
    await User.deleteMany();

    const users = [
      { name: 'Client One', email: 'client1@example.com', password: 'password123', role: 1 },
      { name: 'Freelancer One', email: 'freelancer1@example.com', password: 'password123', role: 0 }
    ];

    // Use save() instead of insertMany() to trigger password hashing
    for (const userData of users) {
      const user = new User(userData);
      await user.save();
    }

    console.log('Users seeded');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

if (require.main === module) {
  importUsers();
}
