// routes/bookmarks.js
const express = require('express');
const router = express.Router();
const Bookmark = require('../models/Bookmark');
const Course = require('../models/Course');
const authMiddleware = require('../middleware/authMiddleware');

// Get user's bookmarked courses
router.get('/my-bookmarks', authMiddleware, async (req, res) => {
  try {
    console.log('📚 Fetching bookmarks for user:', req.user._id);
    
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate('course')
      .sort({ createdAt: -1 });

    console.log('✅ Found bookmarks:', bookmarks.length);
    
    const bookmarkedCourses = bookmarks.map(bookmark => bookmark.course);
    
    res.json({
      success: true,
      courses: bookmarkedCourses
    });
  } catch (error) {
    console.error('❌ Error fetching bookmarks:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch bookmarks',
      details: error.message 
    });
  }
});

// Add course to bookmarks
router.post('/:courseId', authMiddleware, async (req, res) => {
  try {
    const { courseId } = req.params;
    console.log('➕ Adding bookmark for course:', courseId, 'by user:', req.user._id);
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      console.log('❌ Course not found:', courseId);
      return res.status(404).json({ 
        success: false,
        error: 'Course not found' 
      });
    }

    // Check if already bookmarked
    const existingBookmark = await Bookmark.findOne({
      user: req.user._id,
      course: courseId
    });

    if (existingBookmark) {
      console.log('⚠️ Course already bookmarked');
      return res.status(400).json({ 
        success: false,
        error: 'Course already bookmarked' 
      });
    }

    // Create bookmark
    const bookmark = new Bookmark({
      user: req.user._id,
      course: courseId
    });

    await bookmark.save();
    await bookmark.populate('course');

    console.log('✅ Bookmark created successfully');

    res.status(201).json({
      success: true,
      message: 'Course bookmarked successfully',
      course: bookmark.course
    });
  } catch (error) {
    console.error('❌ Error bookmarking course:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to bookmark course',
      details: error.message 
    });
  }
});

// Remove course from bookmarks
router.delete('/:courseId', authMiddleware, async (req, res) => {
  try {
    const { courseId } = req.params;
    console.log('➖ Removing bookmark for course:', courseId, 'by user:', req.user._id);

    const bookmark = await Bookmark.findOneAndDelete({
      user: req.user._id,
      course: courseId
    });

    if (!bookmark) {
      console.log('❌ Bookmark not found');
      return res.status(404).json({ 
        success: false,
        error: 'Bookmark not found' 
      });
    }

    console.log('✅ Bookmark removed successfully');

    res.json({
      success: true,
      message: 'Course removed from bookmarks'
    });
  } catch (error) {
    console.error('❌ Error removing bookmark:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to remove bookmark',
      details: error.message 
    });
  }
});

// Check if course is bookmarked
router.get('/check/:courseId', authMiddleware, async (req, res) => {
  try {
    const { courseId } = req.params;
    console.log('🔍 Checking bookmark status for course:', courseId, 'by user:', req.user._id);

    const bookmark = await Bookmark.findOne({
      user: req.user._id,
      course: courseId
    });

    console.log('✅ Bookmark check result:', !!bookmark);

    res.json({
      success: true,
      isBookmarked: !!bookmark
    });
  } catch (error) {
    console.error('❌ Error checking bookmark:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to check bookmark status',
      details: error.message 
    });
  }
});

module.exports = router;