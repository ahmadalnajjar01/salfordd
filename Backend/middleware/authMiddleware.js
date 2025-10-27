const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    console.log('🔐 Auth Middleware - Token received:', token ? 'YES' : 'NO');
    
    if (!token) {
      return res.status(401).json({ message: 'Please authenticate.', error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('🔓 Decoded token:', decoded);

    const userId = decoded.id;
    console.log('👤 User ID from token:', userId);

    if (!userId) {
      console.log('❌ No user ID found in token');
      return res.status(401).json({ 
        message: 'Please authenticate.', 
        error: 'Invalid token - no user ID found'
      });
    }

    const user = await User.findById(userId);
    console.log('🔍 User found:', user ? `YES - ${user.email}` : 'NO');
    
    if (!user) {
      return res.status(401).json({ message: 'Please authenticate.', error: 'User not found' });
    }

    req.user = user;
    req.token = token;
    next();
    
  } catch (error) {
    console.error('❌ Auth error:', error.message);
    res.status(401).json({ message: 'Please authenticate.', error: error.message });
  }
};

module.exports = authMiddleware;