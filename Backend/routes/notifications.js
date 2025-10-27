const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const Course = require('../models/Course');
const auth = require('../middleware/authMiddleware');
const User = require('../models/User');

router.post('/purchase/:courseId', auth, async (req, res) => {
  try {
    // Verify req.user exists
    if (!req.user || !req.user._id) {
      console.log('User not authenticated');
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // Verify course.instructorId exists
    if (!course.instructorId) {
      console.log('Course instructor not found');
      return res.status(400).json({ message: 'Course instructor not found' });
    }

    // Verify user exists in database
    const user = await User.findById(req.user._id);
    if (!user) {
      console.log('User not found in database');
      return res.status(404).json({ message: 'User not found' });
    }

    const notification = new Notification({
      user: req.user._id,
      course: req.params.courseId,
      teacher: course.instructorId,
      status: 'pending',
    });
    await notification.save();

    const populatedNotification = await Notification.findById(notification._id)
      .populate('user', 'email displayName id')
      .populate('course', 'title');

    // Verify populated user
    if (!populatedNotification.user) {
      console.log('Failed to populate user for notification:', notification._id);
      await Notification.deleteOne({ _id: notification._id }); // Clean up invalid notification
      throw new Error('User population failed');
    }

    const io = req.app.get('io');
    io.to(course.instructorId.toString()).emit('newNotification', populatedNotification);

    console.log('Emitted newNotification to teacher:', course.instructorId);

    res.status(201).json({ message: 'Purchase request sent', notification: populatedNotification });
  } catch (error) {
    console.error('Error in purchase request:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/my-notifications', auth, async (req, res) => {
  try {
    const notifications = await Notification.find({ teacher: req.user._id, status: { $ne: 'declined' } })
      .populate('user', 'email displayName id')
      .populate('course', 'title')
      .sort({ createdAt: -1 });
    res.json({ notifications });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/purchase/:notificationId', auth, async (req, res) => {
  console.log('=== BACKEND: Processing notification ===');
  console.log('Notification ID:', req.params.notificationId);
  console.log('Action:', req.body.action);
  console.log('Teacher ID:', req.user._id);

  try {
    const { action } = req.body;
    if (!['approve', 'decline'].includes(action)) {
      console.log('Invalid action received');
      return res.status(400).json({ message: 'Invalid action' });
    }

    // Fetch notification with populated user and course
    const notification = await Notification.findById(req.params.notificationId)
      .populate('user', 'email displayName id')
      .populate('course', 'title');
    if (!notification) {
      console.log('Notification not found');
      return res.status(404).json({ message: 'Notification not found' });
    }

    console.log('Found notification:', {
      id: notification._id,
      teacher: notification.teacher?.toString(),
      user: notification.user ? notification.user.id : 'undefined',
      course: notification.course ? notification.course._id.toString() : 'undefined',
    });

    if (!notification.teacher) {
      console.log('Teacher reference missing in notification');
      throw new Error('Teacher reference missing');
    }

    if (notification.teacher.toString() !== req.user._id.toString()) {
      console.log('Unauthorized access attempt');
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Update notification status
    notification.status = action === 'approve' ? 'approved' : 'declined';
    await notification.save();
    console.log('Notification status updated to:', notification.status);

    if (action === 'approve') {
      console.log('Processing approval...');

      if (!notification.course) {
        console.log('Course not found in notification');
        throw new Error('Course not found');
      }

      if (!notification.user) {
        console.log('User not found in notification');
        throw new Error('User is not defined');
      }

      const course = await Course.findById(notification.course._id);
      if (!course) {
        console.log('Course not found in database');
        throw new Error('Course not found');
      }

      if (!course.enrolledUsers) course.enrolledUsers = [];
      if (!course.enrolledUsers.includes(notification.user._id)) {
        course.enrolledUsers.push(notification.user._id);
        await course.save();
        console.log('✅ Student added to course enrollment');
      }

      // Add student-teacher relationships and enrolled course
      const student = await User.findById(notification.user._id);
      const teacher = await User.findById(notification.teacher);

      if (!student) {
        console.log('Student not found in database');
        throw new Error('Student not found');
      }
      if (!teacher) {
        console.log('Teacher not found in database');
        throw new Error('Teacher not found');
      }

      if (!student.teachers.includes(teacher._id)) {
        student.teachers.push(teacher._id);
      }
      if (!teacher.students.includes(student._id)) {
        teacher.students.push(student._id);
      }
      if (!student.enrolledCourses.includes(course._id)) {
        student.enrolledCourses.push(course._id);
      }

      await student.save();
      await teacher.save();
      console.log('✅ Student-teacher relationship and enrollment updated');
    } else {
      console.log('Request declined - no relationships created');
    }

    console.log('Process completed successfully');

    const populatedNotification = await Notification.findById(notification._id)
      .populate('user', 'email displayName id')
      .populate('course', 'title');

    if (!populatedNotification) {
      console.log('Failed to repopulate notification');
      throw new Error('Failed to repopulate notification');
    }

    const io = req.app.get('io');
    io.to(notification.teacher.toString()).emit('notificationUpdated', populatedNotification);

    res.json({
      message: `Request ${action}d`,
      notification: populatedNotification,
    });
  } catch (error) {
    console.error('💥 Error in backend route:', error);
    console.error('💥 Error stack:', error.stack);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
module.exports = router;