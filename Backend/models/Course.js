const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  lessons: { type: Number, required: true }, // Number of lessons in this lesson module
  chapters: { type: Number, required: true },
  duration: { type: String, required: true }, // e.g., "2h 30m"
});

const courseSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['trending', 'popular'], 
    required: true 
  },
  title: { 
    type: String, 
    required: true 
  },
  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  price: { 
    type: String, 
    required: true 
  },
  image: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String, 
    default: '' 
  },
  lessons: [lessonSchema],
  enrolledUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: []
  }],
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
});

module.exports = mongoose.model('Course', courseSchema);