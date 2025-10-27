const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
require('dotenv').config();

async function seedStudent() {
  try {
    console.log('Connecting to MongoDB with URI:', process.env.MONGODB_URI.replace(/:([^:@]+)@/, ':<hidden>@'));
    await connectDB();
    console.log('✅ Connected to MongoDB');

    const email = 'student@example.com';
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('⚠️ Student already exists:', email);
      await mongoose.connection.close();
      return;
    }

    const user = new User({
      email: 'student@example.com',
      password: 'password123',
      displayName: 'Student One',
      role: 'student',
    });

    await user.save();
    console.log('✅ Student created:', user.email, 'Role:', user.role);

    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
  } catch (error) {
    console.error('❌ Error seeding student:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedStudent();