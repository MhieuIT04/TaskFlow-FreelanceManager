// backend/seeder.js (CommonJS)
const dotenv = require('dotenv');
const connectDB = require('./config/db'); // CommonJS export

dotenv.config(); // Load biến môi trường từ file .env

// Note: course seeding removed — use dedicated seeders (e.g., seeder-users.js, seeder-tasks.js)
// Hàm import dữ liệu (placeholder in case you add other seeders later)
const importData = async () => {
  try {
    await connectDB(); // chờ kết nối ở đây

    console.log('✅ Seeder placeholder ran (no course data to import).');
    process.exit();
  } catch (error) {
    console.error(`❌ Error importing data: ${error.message}`);
    process.exit(1);
  }
};

// Hàm xóa dữ liệu (placeholder)
const destroyData = async () => {
  try {
    await connectDB();

    console.log('🔥 Seeder placeholder executed (no course data to destroy).');
    process.exit();
  } catch (error) {
    console.error(`❌ Error destroying data: ${error.message}`);
    process.exit(1);
  }
};

// Logic để chạy hàm import hoặc destroy từ command line
if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
} 