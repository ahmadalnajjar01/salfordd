const express = require('express');
const router = express.Router();
const User = require('../models/User');
const UserProfile = require('../models/UserProfile');
const authMiddleware = require('../middleware/authMiddleware');

// Get user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    console.log('📱 Profile request for user:', req.user._id);
    
    // Find or create user profile
    let profile = await UserProfile.findOne({ user: req.user._id });
    console.log('👤 Profile found:', profile ? 'YES' : 'NO');
    
    if (!profile) {
      console.log('🆕 Creating new profile for user:', req.user._id);
      profile = new UserProfile({
        user: req.user._id,
        avatarUrl: `https://i.pravatar.cc/150?u=${req.user._id}`
      });
      await profile.save();
      console.log('✅ New profile created');
    }

    // Return profile data
    const profileData = {
      id: profile._id,
      email: req.user.email,
      name: req.user.displayName || req.user.email.split('@')[0],
      role: req.user.role, // Include role from User model
      isTeacher: req.user.role === 'teacher', // Boolean for frontend to show notifications button
      currentCourses: profile.currentCourses || [],
      history: profile.history || [],
      certificates: profile.certificates || [],
      avatarUrl: profile.avatarUrl
    };

    console.log('📊 Sending profile data:', profileData);
    res.json(profileData);

  } catch (error) {
    console.error('❌ Profile error:', error);
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
});

// Test endpoint to verify auth is working
router.get('/test', authMiddleware, (req, res) => {
  console.log('✅ Test endpoint - User authenticated:', req.user.email);
  res.json({ 
    success: true, 
    message: 'Authentication working!',
    user: {
      id: req.user._id,
      email: req.user.email,
      name: req.user.displayName,
      role: req.user.role // Include role in test response
    }
  });
});

module.exports = router;