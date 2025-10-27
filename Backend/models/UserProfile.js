const mongoose = require('mongoose');

const userProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Reference to the User model
    required: true,
    unique: true, // Ensure one profile per user
  },
  currentCourses: [{
    type: String, // Course IDs or titles (can be expanded to reference a Course model)
    default: [],
  }],
  history: [{
    type: String, // Past course IDs or titles
    default: [],
  }],
  certificates: [{
    type: String, // Certificate IDs or titles
    default: [],
  }],
  avatarUrl: {
    type: String, // URL to user profile image
    default: 'https://i.pravatar.cc/80?img=12', // Default avatar
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const UserProfile = mongoose.model('UserProfile', userProfileSchema);

module.exports = UserProfile;