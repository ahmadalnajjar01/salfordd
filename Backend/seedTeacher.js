const mongoose = require('mongoose'); // Add mongoose import
const connectDB = require('./config/db');
const User = require('./models/User');
require('dotenv').config();

// Verify MONGODB_URI
if (!process.env.MONGODB_URI) {
  console.error('❌ Error: MONGODB_URI is not defined in .env file');
  process.exit(1);
}

async function seedTeacher() {
  try {
    console.log('Connecting to MongoDB with URI:', process.env.MONGODB_URI.replace(/:([^:@]+)@/, ':<hidden>@')); // Hide password
    // Connect to MongoDB Atlas
    await connectDB();
    console.log('✅ Connected to MongoDB');

    // Check if user exists
    const email = 'teacher@example.com';
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('⚠️ Teacher already exists:', email);
      await mongoose.connection.close();
      return;
    }

    // Create teacher user
    const user = new User({
      email: 'teacher@example.com',
      password: 'password123', // Will be hashed by pre('save') hook
      displayName: 'Teacher One',
      role: 'teacher'
    });

    await user.save();
    console.log('✅ Teacher created:', user.email, 'Role:', user.role);

    // Close connection
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
  } catch (error) {
    console.error('❌ Error seeding teacher:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedTeacher();