const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

async function createAdmin() {
  const hashedPassword = await bcrypt.hash('superAdmin@123', 10);
  const admin = new User({
    name: 'Super Admin',
    email: 'admin@gmail.com',
    password: hashedPassword,
    role: 'admin'
  });

  await admin.save();
  console.log('Admin user created');
  process.exit();
}

createAdmin();
